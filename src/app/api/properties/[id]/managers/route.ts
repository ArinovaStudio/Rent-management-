import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { canEditProperty } from "@/lib/permissions";
import { isVerifiedManager } from "@/lib/property-access";
import { emailManagerAssignment } from "@/lib/team-emails";
import { MAX_MANAGERS } from "@/lib/team-limits";

async function guard(req: Request, params: Promise<{ id: string }>) {
  const me = await getCurrentUser();
  if (!me) return { error: NextResponse.json({ error: "Not signed in." }, { status: 401 }) };

  const { id } = await params;
  const property = await prisma.property.findUnique({ where: { id }, select: { id: true, ownerId: true } });
  if (!property || !canEditProperty(me, property)) {
    return { error: NextResponse.json({ error: "You can't manage this property." }, { status: 403 }) };
  }

  const body = await req.json().catch(() => ({}));
  const { managerId } = body;
  const manager = await prisma.user.findUnique({
    where: { id: String(managerId ?? "") },
    select: { id: true, role: true, name: true, email: true, createdById: true },
  });
  if (!manager || manager.role !== "PROPERTY_MANAGER") {
    return { error: NextResponse.json({ error: "Choose a valid manager." }, { status: 400 }) };
  }
  // A Property Admin can only use managers they created or already manage one of their properties; Super Admin can use any.
  if (me.role === "PROPERTY_ADMIN" && manager.createdById !== me.id) {
    const onMine = await prisma.propertyManager.findFirst({
      where: { managerId: manager.id, property: { ownerId: me.id } },
      select: { id: true },
    });
    if (!onMine) {
    return { error: NextResponse.json({ error: "That manager isn't one of your accounts." }, { status: 403 }) };
    }
  }
  if (!(await isVerifiedManager(manager.id))) {
    return { error: NextResponse.json({ error: "This manager hasn't been verified yet." }, { status: 409 }) };
  }
  return { me, property, manager, body };
}

// Primary: every other manager on the property becomes Secondary. Secondary: just this one.
async function setRole(propertyId: string, managerId: string, primary: boolean) {
  await prisma.$transaction([
    ...(primary ? [prisma.propertyManager.updateMany({ where: { propertyId, isPrimary: true }, data: { isPrimary: false } })] : []),
    prisma.propertyManager.update({ where: { propertyId_managerId: { propertyId, managerId } }, data: { isPrimary: primary } }),
  ]);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(req, params);
  if ("error" in g) return g.error;

  // Email only when the manager is newly assigned, not when the same assignment is saved again
  const already = await prisma.propertyManager.findUnique({
    where: { propertyId_managerId: { propertyId: g.property.id, managerId: g.manager.id } },
    select: { id: true },
  });
  if (!already) {
    const count = await prisma.propertyManager.count({ where: { propertyId: g.property.id } });
    if (count >= MAX_MANAGERS) {
      return NextResponse.json({ error: `A property can have at most ${MAX_MANAGERS} managers.` }, { status: 409 });
    }
  }
  await prisma.propertyManager.upsert({
    where: { propertyId_managerId: { propertyId: g.property.id, managerId: g.manager.id } },
    create: { propertyId: g.property.id, managerId: g.manager.id, assignedById: g.me.id },
    update: {},
  });
  if (g.body.role) await setRole(g.property.id, g.manager.id, g.body.role === "PRIMARY");
  if (!already) await emailManagerAssignment(g.property.id, g.manager, g.me.name);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(req, params);
  if ("error" in g) return g.error;

  const where = { propertyId_managerId: { propertyId: g.property.id, managerId: g.manager.id } };
  if (!(await prisma.propertyManager.findUnique({ where, select: { id: true } }))) {
    return NextResponse.json({ error: "This manager isn't on this property." }, { status: 404 });
  }
  await setRole(g.property.id, g.manager.id, g.body.role === "PRIMARY");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard(req, params);
  if ("error" in g) return g.error;

  await prisma.propertyManager.deleteMany({
    where: { propertyId: g.property.id, managerId: g.manager.id },
  });
  return NextResponse.json({ ok: true });
}