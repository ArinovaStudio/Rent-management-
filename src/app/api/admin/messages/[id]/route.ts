import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { notify } from "@/lib/mailer";

type Ctx = { params: Promise<{ id: string }> };
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const isSuper = async () => (await getCurrentUser())?.role === "SUPER_ADMIN";

// Mark as read
export async function PATCH(_req: Request, { params }: Ctx) {
  if (!(await isSuper())) return fail("Not allowed.", 403);
  await prisma.contactMessage.updateMany({ where: { id: (await params).id, readAt: null }, data: { readAt: new Date() } });
  return NextResponse.json({ ok: true });
}

// Reply: emails the sender, then saves the reply
export async function POST(req: Request, { params }: Ctx) {
  if (!(await isSuper())) return fail("Not allowed.", 403);
  const b = await req.json().catch(() => null);
  const response = { subject: str(b?.subject, 200), message: str(b?.message, 4000) };
  if (!response.subject || !response.message) return fail("Enter a subject and a message.", 400);

  const { id } = await params;
  const m = await prisma.contactMessage.findUnique({ where: { id }, select: { name: true, email: true, ticket: true } });
  if (!m) return fail("Message not found.", 404);
  if (!(await notify(m.email, response.subject, `Hi ${m.name},\n\n${response.message}\n\nRef: ${m.ticket}`))) return fail("The email could not be sent. Try again in a moment.", 502);

  const now = new Date();
  await prisma.contactMessage.update({ where: { id }, data: { respondedAt: now, readAt: now, response } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isSuper())) return fail("Not allowed.", 403);
  await prisma.contactMessage.deleteMany({ where: { id: (await params).id } });
  return NextResponse.json({ ok: true });
}
