import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";

export async function GET(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind");
  const where: Record<string, unknown> = {};
  if (kind === "manager") where.role = "PROPERTY_MANAGER";
  else if (kind === "coOwner") where.role = "PROPERTY_ADMIN";
  // Only list accounts created by the current Property Admin; Super Admin sees all.
  if (me.role !== "SUPER_ADMIN") where.createdById = me.id;
  const users = await prisma.user.findMany({ where, select: { id: true, name: true, email: true, role: true }, orderBy: { name: "asc" } });
  return NextResponse.json(users);
}
