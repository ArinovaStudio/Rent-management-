import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/current-user";
import { AdminShell } from "@/components/admin/AdminShell";
import { issueScope } from "@/lib/issues";
import NewIssueForm, { type PropertyCard } from "./new-issue-form";

// Manager's "Raise an issue" page: pick property, then floor, then room, then describe the problem.
// Only the property list loads here. Floors and rooms are fetched when the manager clicks.
export default async function RaiseIssuePage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  if (me.role !== "PROPERTY_MANAGER") redirect("/dashboard/issues");

  const [properties, open] = await Promise.all([
    prisma.property.findMany({
      where: { managers: { some: { managerId: me.id } } },
      select: { id: true, name: true, city: true, type: true, _count: { select: { rooms: { where: { label: { not: "Entire property" } } } } } },
      orderBy: { name: "asc" },
    }),
    prisma.issue.groupBy({ by: ["propertyId"], where: { ...issueScope(me), status: { in: ["OPEN", "IN_PROGRESS"] } }, _count: { _all: true } }),
  ]);
  const openBy = new Map(open.map((o) => [o.propertyId, o._count._all]));

  const cards: PropertyCard[] = properties.map((p) => ({
    id: p.id,
    name: p.name,
    city: p.city,
    type: p.type === "PG" ? "PG" : p.type === "BUILDING" ? "Building" : "Flat",
    isPg: p.type === "PG",
    units: p._count.rooms,
    open: openBy.get(p.id) ?? 0,
  }));

  return (
    <AdminShell role={me.role} name={me.name ?? "Account"}>
      <NewIssueForm properties={cards} />
    </AdminShell>
  );
}