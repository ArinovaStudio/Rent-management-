import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { canManageProperties } from "@/lib/permissions";
import { parsePropertyForm, MAX_IMAGES, imageOrder } from "@/lib/property-form";
import { saveFile, removeFile, saveSensitiveFile, removeSensitiveFile } from "@/lib/uploads";
import { getVerificationStatus, hasUnfinishedOnboarding } from "@/lib/owner-status";
import { sendTeamEmailsAfterSave, parseLogins } from "@/lib/team-emails";
import { MAX_CO_OWNERS, MAX_MANAGERS } from "@/lib/team-limits";

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  // Super Admin skips verification / onboarding lookups.
  if (me.role !== "SUPER_ADMIN") {
    if (!canManageProperties(me.role, await getVerificationStatus(me.id))) {
      return NextResponse.json(
        { error: "Your account must be verified before you can add properties." },
        { status: 403 }
      );
    }
    if (await hasUnfinishedOnboarding(me.id)) {
      return NextResponse.json({ error: "Finish your registration before adding properties." }, { status: 403 });
    }
  }

  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: "Invalid form data." }, { status: 400 });

  const parsed = parsePropertyForm(fd, me.role);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  if (parsed.images.length > MAX_IMAGES) {
    return NextResponse.json({ error: `You can upload up to ${MAX_IMAGES} images.` }, { status: 400 });
  }

  // Super Admin may create on behalf of a Property Admin; everyone else owns what they create.
  let ownerId = me.id;
  const requestedOwner = String(fd.get("ownerId") ?? "");
  if (me.role === "SUPER_ADMIN" && requestedOwner) {
    const owner = await prisma.user.findFirst({
      where: { id: requestedOwner, role: "PROPERTY_ADMIN", ownerProfile: { is: { verificationStatus: "VERIFIED" } } },
      select: { id: true },
    });
    if (!owner) {
      return NextResponse.json({ error: "Choose a Property Admin with verified KYC." }, { status: 400 });
    }
    ownerId = owner.id;
  }

  // Co-owners / managers are created via the property form popup, then linked here by id.
  const coOwnerIds = [...new Set(fd.getAll("coOwnerIds").map((v) => String(v).trim()).filter(Boolean))];
  const managerIds = [...new Set(fd.getAll("managerIds").map((v) => String(v).trim()).filter(Boolean))];
  if (coOwnerIds.length > MAX_CO_OWNERS) {
    return NextResponse.json({ error: `A property can have at most ${MAX_CO_OWNERS} co-owners.` }, { status: 400 });
  }
  if (managerIds.length > MAX_MANAGERS) {
    return NextResponse.json({ error: `A property can have at most ${MAX_MANAGERS} managers.` }, { status: 400 });
  }
  if (coOwnerIds.includes(ownerId)) {
    return NextResponse.json({ error: "The primary owner can't also be a co-owner." }, { status: 400 });
  }
  if (me.role === "SUPER_ADMIN" && coOwnerIds.length > 0 && !requestedOwner) {
    return NextResponse.json({ error: "Choose a primary owner before assigning a co-owner." }, { status: 400 });
  }
  const coOwnerUsers = coOwnerIds.length
    ? await prisma.user.findMany({ where: { id: { in: coOwnerIds }, role: "PROPERTY_ADMIN" }, select: { id: true, name: true, email: true, role: true, createdById: true, createdAt: true } })
    : [];
  if (coOwnerUsers.length !== coOwnerIds.length) {
    return NextResponse.json({ error: "One or more co-owners are not valid Property Admin accounts." }, { status: 400 });
  }
  if (me.role === "PROPERTY_ADMIN" && coOwnerUsers.some((u) => u.createdById !== me.id)) {
    return NextResponse.json({ error: "You can only add co-owners you created." }, { status: 403 });
  }
  const managerUsers = managerIds.length
    ? await prisma.user.findMany({ where: { id: { in: managerIds }, role: "PROPERTY_MANAGER" }, select: { id: true, email: true, name: true, role: true, createdById: true, createdAt: true } })
    : [];
  if (managerUsers.length !== managerIds.length) {
    return NextResponse.json({ error: "One or more managers are not valid Property Manager accounts." }, { status: 400 });
  }
  if (me.role === "PROPERTY_ADMIN" && managerUsers.some((u) => u.createdById !== me.id)) {
    return NextResponse.json({ error: "You can only assign managers you created." }, { status: 403 });
  }

  // Super Admin's own listings go live immediately; Property Admin's always wait for review,
  // even when the owner is VERIFIED (account KYC is not proof of this property's ownership).
  // const status = me.role === "SUPER_ADMIN" ? "APPROVED" : "PENDING";
  // Property approval flow is switched off. A KYC-verified owner's property goes live right away
  // (the verified check above already blocks everyone else).
  const status = "APPROVED" as const;

  // An owner's first property needs ownership/authorization proof, stored apart from their KYC.
  let proof: Awaited<ReturnType<typeof saveSensitiveFile>> | null = null;
  let proofName = "";
  if (me.role === "PROPERTY_ADMIN") {
    const upload = fd.get("authorityProof");
    const file = upload instanceof File && upload.size > 0 ? upload : null;
    const isFirst = (await prisma.property.count({ where: { ownerId } })) === 0;
    if (!file && isFirst) {
      return NextResponse.json({ error: "Upload proof that you own or are authorised to let this property." }, { status: 400 });
    }
    if (file) {
      proof = await saveSensitiveFile(file, `property-authority/${ownerId}`);
      if ("error" in proof) return NextResponse.json({ error: proof.error }, { status: 400 });
      proofName = file.name.slice(0, 200);
    }
  }

  // Room photos are saved first so their paths go into the room rows
  const roomPhotoPaths = await Promise.all(parsed.roomFiles.map((files) => Promise.all(files.map((f) => saveFile(f, "rooms", "image")))));
  
  let property;
  try {
    property = await prisma.property.create({
      data: {
        ...parsed.data,
        ownerId,
        status,
        rooms: { create: parsed.rooms.map(({ id: _id, ...r }, i) => ({ ...r, images: roomPhotoPaths[i] })) },
        ...(coOwnerUsers.length
          ? { coOwners: { create: coOwnerUsers.map((u) => ({ userId: u.id, assignedById: me.id })) } }
          : {}),
        ...(managerUsers.length
          ? { managers: { create: managerUsers.map((u) => ({ managerId: u.id, assignedById: me.id })) } }
          : {}),
        ...(proof && !("error" in proof)
          ? {
              authorityProof: {
                create: {
                  path: proof.path,
                  originalName: proofName,
                  mimeType: proof.mimeType,
                  sizeBytes: proof.sizeBytes,
                  sha256: proof.sha256,
                },
              },
            }
          : {}),
      },
    });
  } catch (err) {
    await Promise.all(roomPhotoPaths.flat().map((p) => removeFile(p)));
    if (proof && !("error" in proof)) await removeSensitiveFile(proof.path);
    throw err;
  }

  const imagePaths = await Promise.all(parsed.images.map((f) => saveFile(f, "images", "image")));
  const categoryMediaRows = await Promise.all(parsed.categoryMedia.map(async (item) => ({
    propertyId: property.id,
    capacity: item.capacity,
    mediaType: item.mediaType,
    path: await saveFile(item.file, item.mediaType === "IMAGE" ? "images/pg-categories" : "videos/pg-categories", item.mediaType === "IMAGE" ? "image" : "video"),
    originalName: item.file.name.slice(0, 200),
    mimeType: item.file.type,
    sizeBytes: item.file.size,
  })));
  const order = imageOrder(parsed.imageOrder, [], imagePaths.length);
  const videoPath = parsed.videoFile ? await saveFile(parsed.videoFile, "videos", "video") : null;
  const docRows = await Promise.all(
    parsed.docs.map(async (d) => ({
      name: d.name,
      path: await saveFile(d.file, `docs/${property.id}`, "doc"),
    }))
  );
  try {
    await prisma.$transaction([
      prisma.propertyImage.createMany({
        data: imagePaths.map((path, i) => ({ propertyId: property.id, path, sortOrder: order.indexOf(`new:${i}`) })),
      }),
      prisma.propertyDocument.createMany({ data: docRows.map((d) => ({ ...d, propertyId: property.id })) }),
      ...(categoryMediaRows.length ? [prisma.roomCategoryMedia.createMany({ data: categoryMediaRows })] : []),
      ...(videoPath ? [prisma.property.update({ where: { id: property.id }, data: { videoPath } })] : []),
    ]);
  } catch (err) {
    await Promise.all(categoryMediaRows.map((media) => removeFile(media.path)));
    throw err;
  }

  // People are mailed only now that the property is saved.
  const who = (me as unknown as { name?: string }).name ?? "A Property Admin";
  const logins = parseLogins(fd.get("teamLogin"));
  const fresh = Date.now() - 24 * 3600 * 1000;
  for (const u of [...coOwnerUsers, ...managerUsers]) if (u.createdById !== me.id || u.createdAt.getTime() < fresh) delete logins[u.id];
  await sendTeamEmailsAfterSave(property.id, { coOwners: coOwnerUsers, managers: managerUsers, logins, by: who });

  return NextResponse.json({ id: property.id, status }, { status: 201 });
}
