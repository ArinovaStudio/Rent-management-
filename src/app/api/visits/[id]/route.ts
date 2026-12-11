import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { inboxPropertyWhere } from "@/lib/inbox";

// Delete a visit request. The visit's property must be in the person's inbox scope.
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;
  const done = await prisma.visitRequest.deleteMany({ where: { id, property: inboxPropertyWhere(me) } });
  if (!done.count) return NextResponse.json({ error: "Visit request not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
