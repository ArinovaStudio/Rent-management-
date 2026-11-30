import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type DashboardData = {
  properties: number;
  residents: number;
  capacity: number;
  occupancy: number;
  rentThisMonth: number;
  liveListings: number;
  waitingReview: number;
  openIssueCount: number;
  trend: { month: string; collected: number; unpaid: number }[];
  propertyTypes: { name: string; value: number }[];
  cities: { name: string; value: number }[];
  recentProperties: { id: string; name: string; city: string; type: string; status: string; residents: number; capacity: number; createdAt: string }[];
  openIssues: { id: string; title: string; property: string; priority: string; createdAt: string }[];
  attention: { propertyApprovals: number; kycReviews: number; escalatedIssues: number } | null;
};

type DashboardUser = { id: string; role: "SUPER_ADMIN" | "PROPERTY_ADMIN" | "PROPERTY_MANAGER" };

export async function getDashboardData(me: DashboardUser): Promise<DashboardData> {
  const propertyWhere: Prisma.PropertyWhereInput = me.role === "SUPER_ADMIN"
    ? {}
    : me.role === "PROPERTY_MANAGER"
    ? { managers: { some: { managerId: me.id } } }
    : { OR: [{ ownerId: me.id }, { coOwners: { some: { userId: me.id } } }] };
  const now = new Date();
  const periodFor = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const periodDates = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 5 + i, 1));
  const periodStart = periodFor(periodDates[0]!);
  const currentPeriod = periodFor(now);

  const [properties, typeCounts, cityCounts, roomRows, rentRows, propertyStatuses, issueStatuses, openIssues, pendingKyc, escalatedIssues] = await Promise.all([
    prisma.property.findMany({
      where: propertyWhere,
      select: { id: true, name: true, city: true, type: true, status: true, createdAt: true, rooms: { where: { isActive: true }, select: { capacity: true, allocations: { where: { status: "ACTIVE", isHousemate: false }, select: { occupants: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.property.groupBy({ by: ["type"], where: propertyWhere, _count: { _all: true } }),
    prisma.property.groupBy({ by: ["city"], where: propertyWhere, _count: { _all: true } }),
    prisma.room.findMany({ where: { isActive: true, property: propertyWhere }, select: { capacity: true, roomType: true, property: { select: { type: true, city: true } }, allocations: { where: { status: "ACTIVE", isHousemate: false }, select: { occupants: true } } } }),
    prisma.rentPayment.groupBy({ by: ["period", "paid"], where: { period: { gte: periodStart }, allocation: { room: { property: propertyWhere } } }, _sum: { amount: true } }),
    prisma.property.groupBy({ by: ["status"], where: propertyWhere, _count: { _all: true } }),
    prisma.issue.groupBy({ by: ["status"], where: { property: propertyWhere }, _count: { _all: true } }),
    prisma.issue.findMany({ where: { property: propertyWhere, status: { in: ["OPEN", "IN_PROGRESS"] } }, select: { id: true, title: true, priority: true, createdAt: true, property: { select: { name: true } } }, orderBy: [{ priority: "asc" }, { createdAt: "desc" }], take: 4 }),
    me.role === "SUPER_ADMIN" ? prisma.ownerProfile.count({ where: { verificationStatus: "KYC_PENDING" } }) : Promise.resolve(0),
    me.role === "SUPER_ADMIN" ? prisma.issue.count({ where: { escalatedAt: { not: null }, status: { in: ["OPEN", "IN_PROGRESS"] } } }) : Promise.resolve(0),
  ]);

  const active = (rooms: typeof roomRows) => rooms.reduce((sum, room) => sum + room.allocations.reduce((n, allocation) => n + allocation.occupants, 0), 0);
  const occupiedResidents = active(roomRows);
  let totalCapacity = 0;
  let occupied = 0;
  for (const room of roomRows) {
    if (room.property.type === "BUILDING") {
      totalCapacity += 1;
      occupied += room.allocations.length ? 1 : 0;
    } else {
      totalCapacity += room.capacity;
      occupied += room.allocations.reduce((sum, allocation) => sum + allocation.occupants, 0);
    }
  }
  const rentByPeriod = new Map<string, { collected: number; unpaid: number }>();
  rentRows.forEach((row) => {
    const current = rentByPeriod.get(row.period) ?? { collected: 0, unpaid: 0 };
    if (row.paid) current.collected += row._sum.amount ?? 0;
    else current.unpaid += row._sum.amount ?? 0;
    rentByPeriod.set(row.period, current);
  });
  const trend = periodDates.map((date) => {
    const period = periodFor(date);
    const totals = rentByPeriod.get(period) ?? { collected: 0, unpaid: 0 };
    return { month: date.toLocaleDateString("en-IN", { month: "short" }), ...totals };
  });
  const currentRent = rentByPeriod.get(currentPeriod)?.collected ?? 0;
  const statusCount = new Map(propertyStatuses.map((row) => [row.status, row._count._all]));
  const issueStatusCount = new Map(issueStatuses.map((row) => [row.status, row._count._all]));
  const propertyCount = typeCounts.reduce((sum, row) => sum + row._count._all, 0);
  const issueCount = (issueStatusCount.get("OPEN") ?? 0) + (issueStatusCount.get("IN_PROGRESS") ?? 0);
  const pendingProperties = statusCount.get("PENDING") ?? 0;
  const typeName: Record<string, string> = { PG: "PG", APARTMENT: "Flat / Apartment", FLAT: "Flat / Apartment", BUILDING: "Building" };
  const cityOccupancy = new Map<string, { capacity: number; occupied: number }>();
  roomRows.forEach((room) => {
    const row = cityOccupancy.get(room.property.city) ?? { capacity: 0, occupied: 0 };
    if (room.property.type === "BUILDING") {
      row.capacity += 1;
      row.occupied += room.allocations.length ? 1 : 0;
    } else {
      row.capacity += room.capacity;
      row.occupied += room.allocations.reduce((sum, allocation) => sum + allocation.occupants, 0);
    }
    cityOccupancy.set(room.property.city, row);
  });
  cityCounts.forEach((row) => { if (!cityOccupancy.has(row.city)) cityOccupancy.set(row.city, { capacity: 0, occupied: 0 }); });
  const recentProperties = properties.map((property) => {
    const residents = property.rooms.reduce((sum, room) => sum + room.allocations.reduce((n, allocation) => n + allocation.occupants, 0), 0);
    const capacity = property.type === "BUILDING" ? property.rooms.length : property.rooms.reduce((sum, room) => sum + room.capacity, 0);
    return { id: property.id, name: property.name, city: property.city, type: typeName[property.type] ?? property.type, status: property.status, residents, capacity, createdAt: property.createdAt.toISOString() };
  });

  return {
    properties: propertyCount,
    residents: occupiedResidents,
    capacity: totalCapacity,
    occupancy: totalCapacity ? Math.round((occupied / totalCapacity) * 100) : 0,
    rentThisMonth: currentRent,
    liveListings: statusCount.get("APPROVED") ?? 0,
    waitingReview: (statusCount.get("PENDING") ?? 0) + (statusCount.get("NEEDS_MORE_INFO") ?? 0),
    openIssueCount: issueCount,
    trend,
    propertyTypes: typeCounts.map((row) => ({ name: typeName[row.type] ?? row.type, value: row._count._all })),
    cities: [...cityOccupancy].map(([name, stats]) => ({ name, value: stats.capacity ? Math.round((stats.occupied / stats.capacity) * 100) : 0 })).sort((a, b) => b.value - a.value).slice(0, 6),
    recentProperties: recentProperties,
    openIssues: openIssues.map((issue) => ({ id: issue.id, title: issue.title, property: issue.property.name, priority: issue.priority, createdAt: issue.createdAt.toISOString() })),
    attention: me.role === "SUPER_ADMIN" ? { propertyApprovals: pendingProperties, kycReviews: pendingKyc, escalatedIssues } : null,
  };
}
