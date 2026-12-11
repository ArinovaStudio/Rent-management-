import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { VIEWING_TYPES } from "@/lib/inbox";
import { todayIST } from "@/lib/inbox-db";
import { makeVisitTicket } from "@/lib/inbox-ticket";
import { notifyEmails } from "@/lib/issues";
import { tooMany } from "@/lib/rate-limit";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(`visit:${ip}`, 5, 10 * 60_000)) return bad("Too many requests. Please wait a few minutes and try again.", 429);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return bad("Invalid request.");

  const name = str(body.name, 100);
  const email = str(body.email, 200).toLowerCase();
  const phone = str(body.phone, 30);
  const unit = str(body.unit, 100) || null;
  const message = str(body.message, 2000) || null;
  const date = str(body.date, 10);
  const viewingType = str(body.viewingType, 20);

  if (!name) return bad("Enter your full name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Enter a valid email address.");
  if (phone.replace(/\D/g, "").length < 7) return bad("Enter a valid phone number.");
  if (!(VIEWING_TYPES as readonly string[]).includes(viewingType)) return bad("Choose a viewing type.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return bad("Choose a preferred date.");
  if (date < todayIST()) return bad("The preferred date can't be in the past.");

  const { id } = await params;
  const property = await prisma.property.findFirst({
    where: { id, isActive: true },
    select: { name: true, owner: { select: { email: true } }, managers: { select: { manager: { select: { email: true } } } }, coOwners: { select: { user: { select: { email: true } } } }, },
  });
  if (!property) return bad("This property is not available.", 404);

  let ticket = "";
  for (let i = 0; i < 5 && !ticket; i++) {
    const t = makeVisitTicket(property.name);
    try {
      await prisma.visitRequest.create({ data: { ticket: t, propertyId: id, name, email, phone, unit, viewingType, date, message }, select: { id: true } });
      ticket = t;
    } catch (e) {
      if ((e as { code?: string }).code !== "P2002") throw e; // only a taken ticket is retried
    }
  }
  if (!ticket) return bad("Something went wrong. Please try again.", 500);

  void notifyEmails(
    [property.owner.email, ...property.managers.map((m) => m.manager.email), ...property.coOwners.map((c) => c.user.email)],
    `New viewing request ${ticket} for ${property.name}`,
    `${name} (${email}, ${phone}) asked to view ${property.name}${unit ? ` (${unit})` : ""} on ${date} · ${viewingType}.\n${message ? `\nMessage: ${message}\n` : ""}\nOpen your Inbox to respond.`,
  ).catch(() => {});

  return NextResponse.json({ ok: true, ticket }, { status: 201 });
}
