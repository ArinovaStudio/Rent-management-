import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { removeFile } from "@/lib/uploads";
import { HOME_KEY, normalizeHomeSettings, usedImages } from "@/lib/home-settings";

// Super Admin only: saves the home page settings.
export async function PUT(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (me.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid data." }, { status: 400 });
  const next = normalizeHomeSettings(body);

  const old = await prisma.siteSettings.findUnique({ where: { key: HOME_KEY } });
  await prisma.siteSettings.upsert({
    where: { key: HOME_KEY },
    create: { key: HOME_KEY, value: next, updatedById: me.id },
    update: { value: next, updatedById: me.id },
  });

  // Delete uploaded photos that are not used any more
  const keep = new Set(usedImages(next));
  await Promise.all(usedImages(normalizeHomeSettings(old?.value)).filter((p) => !keep.has(p)).map(removeFile));

  revalidatePath("/");
  return NextResponse.json({ ok: true, settings: next });
}
