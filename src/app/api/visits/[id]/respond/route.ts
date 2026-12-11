import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { RESPONSE_LABEL, VIEWING_TYPES, inboxPropertyWhere, type ResponseKind, type ViewingType, type VisitResponse } from "@/lib/inbox";
import { notify } from "@/lib/mailer";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// Email the visitor, and only if that worked save the reply. A failed send returns an error, so the card never shows "Responded".
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me) return fail("Not signed in.", 401);

  const b = await req.json().catch(() => null);
  const kind = str(b?.kind, 12) as ResponseKind;
  const type = str(b?.type, 20) as ViewingType;
  if (!(kind in RESPONSE_LABEL) || !(VIEWING_TYPES as readonly string[]).includes(type)) return fail("Invalid reply.", 400);
  const response: VisitResponse = { kind, type, subject: str(b?.subject, 200), date: str(b?.date, 10), time: str(b?.time, 5), place: str(b?.place, 300), message: str(b?.message, 2000) };
  if (!response.subject) return fail("Enter a subject.", 400);
  if (kind !== "decline" && (!/^\d{4}-\d{2}-\d{2}$/.test(response.date) || !response.time)) return fail("Choose a date and time for the visit.", 400);

  const { id } = await params;
  const visit = await prisma.visitRequest.findFirst({
    where: { id, property: inboxPropertyWhere(me) },
    select: { name: true, email: true, ticket: true, property: { select: { name: true } } },
  });
  if (!visit) return fail("Visit request not found.", 404);

  const lines = [`Hi ${visit.name},`, ""];
  if (kind === "decline") lines.push(`Sorry, we can't host your viewing of ${visit.property.name} (ticket ${visit.ticket}).`);
  else {
    lines.push(kind === "confirm" ? `Your viewing of ${visit.property.name} is confirmed (ticket ${visit.ticket}).` : `We'd like to suggest another time for your viewing of ${visit.property.name} (ticket ${visit.ticket}).`);
    lines.push("", `Date: ${response.date}, ${response.time}`);
    if (kind === "confirm") { lines.push(`Type: ${response.type}`); if (response.place) lines.push(`${response.type === "Video Tour" ? "Video link" : "Meet at"}: ${response.place}`); }
  }
  if (response.message) lines.push("", response.message);

  if (!(await notify(visit.email, response.subject, lines.join("\n")))) return fail("The email could not be sent. Try again in a moment.", 502);

  const now = new Date();
  await prisma.visitRequest.update({ where: { id }, data: { respondedAt: now, readAt: now, response } });
  return NextResponse.json({ ok: true });
}
