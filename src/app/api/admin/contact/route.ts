import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { ABOUT_KEY, normalizeAbout } from "@/lib/about-settings";
import { PHONE_ERROR, validPhone } from "@/lib/phone";
import { hoursError } from "@/lib/support-hours";
import { CONTACT_KEY, normalizeContact } from "@/lib/contact-settings";

// Super Admin only: saves the Contact page. Offices are shared with the About page, so they are stored there.
export async function PUT(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (me.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body?.contact || !Array.isArray(body.offices)) return NextResponse.json({ error: "Invalid data." }, { status: 400 });

  const old = await prisma.siteSettings.findUnique({ where: { key: ABOUT_KEY } });
  const contact = normalizeContact(body.contact);
  const about = normalizeAbout({ ...normalizeAbout(old?.value), offices: body.offices });

  if (![contact.phone, ...about.offices.map((o) => o.phone)].every(validPhone)) return NextResponse.json({ error: PHONE_ERROR }, { status: 400 });
  const badHours = hoursError(contact.hours);
  if (badHours) return NextResponse.json({ error: badHours }, { status: 400 });

  const save = (key: string, value: object) =>
    prisma.siteSettings.upsert({ where: { key }, create: { key, value, updatedById: me.id }, update: { value, updatedById: me.id } });
  await prisma.$transaction([save(CONTACT_KEY, contact), save(ABOUT_KEY, about)]);

  revalidatePath("/contact");
  revalidatePath("/about");
  return NextResponse.json({ ok: true, contact, offices: about.offices });
}
