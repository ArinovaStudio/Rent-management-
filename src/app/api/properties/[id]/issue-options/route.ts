import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { isAssignedManager } from "@/lib/property-access";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
// A flat rented as one unit has a single room with this name. It means the same as "Whole property", so it is never listed.
const WHOLE = "Entire property";

// Feeds the step-by-step "Raise an issue" form for a manager.
//   GET .../issue-options              -> floors of the property + who the issue can go to
//   GET .../issue-options?floor=1      -> rooms on that floor (floor=none: rooms with no floor, floor=all: every room)
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me) return fail("Not signed in.", 401);
  if (me.role !== "PROPERTY_MANAGER") return fail("Only managers can raise issues.", 403);
  const { id } = await params;
  if (!(await isAssignedManager(me.id, id))) return fail("You aren't assigned to this property.", 403);

  const floor = new URL(req.url).searchParams.get("floor");
  const roomWhere = { propertyId: id, label: { not: WHOLE } };

  if (floor === null) {
    const [groups, property] = await Promise.all([
      prisma.room.groupBy({ by: ["floor"], where: roomWhere, _count: { _all: true }, orderBy: { floor: "asc" } }),
      prisma.property.findUnique({
        where: { id },
        select: { owner: { select: { id: true, name: true } }, coOwners: { select: { user: { select: { id: true, name: true } } } } },
      }),
    ]);
    if (!property) return fail("Property not found.", 404);
    return NextResponse.json({
      floors: groups.map((g) => ({
        key: g.floor == null ? "none" : String(g.floor),
        label: g.floor == null ? "Other rooms" : g.floor === 0 ? "Ground floor" : `Floor ${g.floor}`,
        count: g._count._all,
      })),
      recipients: [
        { id: property.owner.id, name: property.owner.name, label: "Main owner" },
        ...property.coOwners.map((c) => ({ id: c.user.id, name: c.user.name, label: "Co-owner" })),
      ],
    });
  }

  let floorFilter: { floor?: number | null } = {};
  if (floor === "none") floorFilter = { floor: null };
  else if (floor !== "all") {
    const n = Number.parseInt(floor, 10);
    if (Number.isNaN(n)) return fail("Invalid floor.");
    floorFilter = { floor: n };
  }
  const rooms = await prisma.room.findMany({
    where: { ...roomWhere, ...floorFilter },
    select: {
      id: true, label: true, floor: true, capacity: true,
      allocations: { where: { status: "ACTIVE" }, select: { id: true, fullName: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({
    rooms: rooms.map((r) => ({ id: r.id, label: r.label, floor: r.floor, capacity: r.capacity, residents: r.allocations.map((a) => ({ id: a.id, name: a.fullName })) })),
  });
}