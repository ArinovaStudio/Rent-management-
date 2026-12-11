import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { makeVisitTicket } from "@/lib/inbox-ticket";
import { tooMany } from "@/lib/rate-limit";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const EXTRA: Record<string, string[]> = { rent: ["City", "Monthly rent budget"], owner: ["Property type", "Number of units"], partner: [], press: [] };

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(`contact:${ip}`, 5, 10 * 60_000)) return bad("Too many requests. Please wait a few minutes and try again.", 429);

  const b = await req.json().catch(() => null);
  const topic = str(b?.topic, 10);
  if (!Object.hasOwn(EXTRA, topic)) return bad("Invalid request.");
  const name = str(b.name, 100);
  const email = str(b.email, 200).toLowerCase();
  const phone = str(b.phone, 30) || null;
  const message = str(b.message, 2000);
  if (!name) return bad("Enter your full name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Enter a valid email address.");
  if (!message) return bad("Write a message.");

  const details = Object.fromEntries(EXTRA[topic].map((k) => [k, str(b[k], 60)]).filter(([, v]) => v));
  // 8 random digits: a clash is very unlikely, and the visitor can simply send again.
  await prisma.contactMessage.create({ data: { ticket: makeVisitTicket(topic, undefined, "MSG"), topic, name, email, phone, message, details }, select: { id: true } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
