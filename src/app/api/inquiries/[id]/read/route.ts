import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { inboxPropertyWhere } from "@/lib/inbox";

export async function PATCH(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;
  await prisma.inquiry.updateMany({ where: { id, readAt: null, property: inboxPropertyWhere(me) }, data: { readAt: new Date() } });
  return NextResponse.json({ ok: true });
}
