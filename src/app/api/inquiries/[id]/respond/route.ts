import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { inboxPropertyWhere, type InquiryResponse } from "@/lib/inbox";
import { notify } from "@/lib/mailer";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me) return fail("Not signed in.", 401);

  const b = await req.json().catch(() => null);
  const response: InquiryResponse = { subject: str(b?.subject, 200), message: str(b?.message, 4000) };
  if (!response.subject) return fail("Enter a subject.", 400);
  if (!response.message) return fail("Write a message.", 400);

  const { id } = await params;
  const inquiry = await prisma.inquiry.findFirst({
    where: { id, property: inboxPropertyWhere(me) },
    select: { name: true, email: true, ticket: true, property: { select: { name: true } } },
  });
  if (!inquiry) return fail("Enquiry not found.", 404);

  const text = `Hi ${inquiry.name},\n\n${response.message}\n\nRef: ${inquiry.ticket} · ${inquiry.property.name}`;
  if (!(await notify(inquiry.email, response.subject, text))) return fail("The email could not be sent. Try again in a moment.", 502);

  const now = new Date();
  await prisma.inquiry.update({ where: { id }, data: { respondedAt: now, readAt: now, response } });
  return NextResponse.json({ ok: true });
}
