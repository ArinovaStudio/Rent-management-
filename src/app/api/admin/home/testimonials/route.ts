import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";

// Super Admin only: add, change and remove testimonials shown on the home page.
async function guard() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (me.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  return null;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function parse(b: Record<string, unknown>) {
  const quote = text(b.quote, 220), name = text(b.name, 60);
  if (!quote || !name) return null;
  return {
    quote, name,
    role: text(b.role, 60) || null,
    audience: b.audience === "OWNERS" ? ("OWNERS" as const) : ("SEEKERS" as const),
    isActive: typeof b.isActive === "boolean" ? b.isActive : true,
    sortOrder: Number.isFinite(Number(b.sortOrder)) ? Math.min(999, Math.max(0, Math.round(Number(b.sortOrder)))) : 0,
  };
}

export async function POST(req: Request) {
  const denied = await guard(); if (denied) return denied;
  const data = parse(await req.json().catch(() => ({})));
  if (!data) return NextResponse.json({ error: "Write the quote and the person's name." }, { status: 400 });
  const row = await prisma.testimonial.create({ data });
  revalidatePath("/");
  return NextResponse.json({ ok: true, testimonial: row });
}

export async function PATCH(req: Request) {
  const denied = await guard(); if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const data = parse(body);
  if (!data || typeof body.id !== "string") return NextResponse.json({ error: "Write the quote and the person's name." }, { status: 400 });
  const row = await prisma.testimonial.update({ where: { id: body.id }, data }).catch(() => null);
  if (!row) return NextResponse.json({ error: "Testimonial not found." }, { status: 404 });
  revalidatePath("/");
  return NextResponse.json({ ok: true, testimonial: row });
}

export async function DELETE(req: Request) {
  const denied = await guard(); if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  if (typeof body.id !== "string") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  await prisma.testimonial.delete({ where: { id: body.id } }).catch(() => {});
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
