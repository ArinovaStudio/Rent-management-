import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";

// Counts one view of a public property page: once per visitor per day (cookie), and never for
// signed-in staff (owners, managers, admins) or bots, so owners can't push their own listing up.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|curl|wget/i;
const COOKIE = "pv";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = NextResponse.json({ ok: true });
  if (BOT.test(req.headers.get("user-agent") ?? "")) return ok;
  if (await getCurrentUser()) return ok;

  const seen = (req.cookies.get(COOKIE)?.value ?? "").split(",").filter(Boolean);
  if (seen.includes(id)) return ok;

  const done = await prisma.property.updateMany({ where: { id, isActive: true }, data: { viewCount: { increment: 1 } } });
  if (done.count) ok.cookies.set(COOKIE, [id, ...seen].slice(0, 40).join(","), { maxAge: 60 * 60 * 24, path: "/", sameSite: "lax", httpOnly: true });
  return ok;
}
