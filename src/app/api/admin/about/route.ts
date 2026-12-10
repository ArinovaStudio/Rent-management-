import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { ABOUT_KEY, normalizeAbout, usedPhotos } from "@/lib/about-settings";
import { removeFile } from "@/lib/uploads";

// Super Admin only: saves story, team, offices and stats of the public About page.
export async function PUT(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (me.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid data." }, { status: 400 });
  const value = normalizeAbout(body);

  const old = await prisma.siteSettings.findUnique({ where: { key: ABOUT_KEY } });
  await prisma.siteSettings.upsert({
    where: { key: ABOUT_KEY },
    create: { key: ABOUT_KEY, value, updatedById: me.id },
    update: { value, updatedById: me.id },
  });

  // Delete uploaded photos that are not used any more
  const keep = new Set(usedPhotos(value));
  await Promise.all(usedPhotos(normalizeAbout(old?.value)).filter((p) => !keep.has(p)).map(removeFile));

  revalidatePath("/about");
  revalidatePath("/contact"); // offices are shown there too
  return NextResponse.json({ ok: true, settings: value });
}
