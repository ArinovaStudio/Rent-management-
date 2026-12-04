import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { isValidEmail, normalizeMobile } from "@/lib/owner-validation";
import { checkFile, removeFile, saveFile } from "@/lib/uploads";
import { startSession } from "@/lib/session";
import { notify } from "@/lib/mailer";

const collapse = (v: string) => v.trim().replace(/\s+/g, " ");

// The signed-in person's own photo path (used by the sidebar avatar). null = no photo, show initials.
export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const p = await prisma.ownerProfile.findUnique({ where: { userId: me.id }, select: { photoPath: true } });
  return NextResponse.json({ photoPath: p?.photoPath ?? null });
}

// Edits the signed-in person's own details. Multipart body; only the keys that are sent are changed:
// name, email, phone, addressLine1, addressLine2, city, state, postalCode, photo.
//  - A new email or mobile number is saved as NOT verified. The person verifies it again with a code.
//  - Name goes to both User.name and the owner profile's legal name (same as onboarding step 1).
//  - Their KYC status is not touched.
export async function PATCH(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: "Invalid form data." }, { status: 400 });

  const has = (k: string) => fd.has(k);
  const text = (k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string) : "");
  const profile = await prisma.ownerProfile.findUnique({
    where: { userId: me.id },
    select: { id: true, legalName: true, phone: true, photoPath: true, addressLine1: true, addressLine2: true, city: true, state: true, postalCode: true },
  });

  const e: Record<string, string> = {};
  const userData: { name?: string; email?: string; emailVerifiedAt?: null } = {};
  const profData: Record<string, unknown> = {};
  let emailChanged = false;
  let phoneChanged = false;

  // ---- name
  if (has("name")) {
    const name = collapse(text("name"));
    if (name.length < 2 || name.length > 120) e.name = "Enter your full name.";
    else if (name !== me.name) { userData.name = name; if (profile) profData.legalName = name; }
  }

  // ---- email: the new address starts unverified (Super Admin has no email verification)
  if (has("email")) {
    const email = text("email").trim().toLowerCase();
    if (!isValidEmail(email)) e.email = "Enter a valid email address.";
    else if (email !== me.email.toLowerCase()) {
      const taken = await prisma.user.findUnique({ where: { email }, select: { id: true } });
      if (taken) e.email = "That email is already used by another account.";
      else {
        userData.email = email;
        if (me.role !== "SUPER_ADMIN") { userData.emailVerifiedAt = null; emailChanged = true; }
      }
    }
  }

  // ---- mobile
  if (has("phone")) {
    const phone = normalizeMobile(text("phone").trim());
    if (!profile) e.phone = "This account has no profile to keep a mobile number on.";
    else if (!phone) e.phone = "Enter a valid 10-digit mobile number.";
    else if (phone !== profile.phone) { profData.phone = phone; profData.phoneVerifiedAt = null; phoneChanged = true; }
  }

  // ---- address (same rules as onboarding step 2). Keys not sent keep their saved value.
  const ADDRESS = ["addressLine1", "addressLine2", "city", "state", "postalCode"] as const;
  if (ADDRESS.some(has)) {
    if (!profile) e.addressLine1 = "This account has no profile to keep an address on.";
    else {
      const pick = (k: (typeof ADDRESS)[number]) => collapse(has(k) ? text(k) : profile[k] ?? "");
      const a = { addressLine1: pick("addressLine1"), addressLine2: pick("addressLine2"), city: pick("city"), state: pick("state"), postalCode: pick("postalCode").replace(/\s/g, "") };
      if (a.addressLine1.length < 5 || a.addressLine1.length > 200) e.addressLine1 = "Enter your street address.";
      if (a.addressLine2.length > 200) e.addressLine2 = "Keep this under 200 characters.";
      if (a.city.length < 2 || a.city.length > 80) e.city = "Enter your city.";
      if (a.state.length < 2 || a.state.length > 80) e.state = "Enter your state.";
      if (!/^[1-9]\d{5}$/.test(a.postalCode)) e.postalCode = "Enter a valid 6-digit PIN code.";
      for (const k of ADDRESS) {
        const next = a[k] || null;
        if (!e[k] && next !== (profile[k] || null)) profData[k] = next;
      }
    }
  }

  // ---- photo
  const photo = fd.get("photo");
  const newPhoto = photo instanceof File && photo.size > 0 ? photo : null;
  if (newPhoto) {
    const err = checkFile(newPhoto, "image");
    if (!profile) e.photo = "This account has no profile to keep a photo on.";
    else if (err) e.photo = err;
  }

  // ---- remove photo (only when no new photo is sent with it)
  const removePhoto = fd.get("removePhoto") === "1" && !newPhoto && !!profile?.photoPath;
  if (removePhoto) profData.photoPath = null;

  if (Object.keys(e).length) return NextResponse.json({ error: "Check the highlighted fields.", fieldErrors: e }, { status: 400 });

  const photoPath = newPhoto ? await saveFile(newPhoto, "images/people", "image") : null;
  if (photoPath) profData.photoPath = photoPath;

  try {
    await prisma.$transaction([
      ...(Object.keys(userData).length ? [prisma.user.update({ where: { id: me.id }, data: userData })] : []),
      ...(profile && Object.keys(profData).length ? [prisma.ownerProfile.update({ where: { id: profile.id }, data: profData })] : []),
    ]);
  } catch (err) {
    if (photoPath) await removeFile(photoPath);
    // Someone took that email between our check and the save
    if ((err as { code?: string }).code === "P2002") return NextResponse.json({ error: "Check the highlighted fields.", fieldErrors: { email: "That email is already used by another account." } }, { status: 400 });
    throw err;
  }
  if ((photoPath || removePhoto) && profile?.photoPath) await removeFile(profile.photoPath);

  // Best-effort emails: the new address learns it must be verified, the old one gets a security notice
  if (userData.email) {
    await Promise.all([
      notify(userData.email, "Verify your new email", "This email address was added to your Rental Portal account. Open your profile and verify it with the 6-digit code we send you."),
      notify(me.email, "Your account email was changed", `The email on your Rental Portal account was changed to ${userData.email}. If this wasn't you, contact support right away.`),
    ]);
  }

  const res = NextResponse.json({ ok: true, name: userData.name ?? me.name, reverify: { email: emailChanged, phone: phoneChanged } });
  // The session token carries the name, so a new name needs a fresh token
  if (userData.name) await startSession(res, { id: me.id, role: me.role, name: userData.name });
  return res;
}
