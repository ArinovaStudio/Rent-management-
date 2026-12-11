import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/current-user";
import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
import PropertyFilterBar from "@/components/admin/PropertyFilterBar";
import { splitFilter } from "@/lib/property-filter";
import { SORT_OPTIONS, inboxPropertyWhere } from "@/lib/inbox";
import { inquirySelect, toInquiry, toVisit, visitSelect } from "@/lib/inbox-db";
import VisitsTable from "./visits-table";
import InquiriesTable from "./inquiries-table";

type SP = { tab?: string; q?: string; property?: string; sort?: string };

export default async function InboxPage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  if (me.role === "SUPER_ADMIN") redirect("/admin/dashboard"); // the inbox is for Property Admins and managers

  const sp = await searchParams;
  const tab = sp.tab === "inquiries" ? "inquiries" : "visits";

  // Property Admin: their own properties. Manager: the ones they are assigned to.
  const properties = await prisma.property.findMany({
    where: inboxPropertyWhere(me),
    orderBy: { name: "asc" },
    select: { id: true, name: true, address: true, city: true },
  });

  // Only the person's own properties are ever queried. The property filter can only narrow that list.
  const allowed = properties.map((p) => p.id);
  const picked = splitFilter(sp.property).filter((id) => allowed.includes(id));
  const q = sp.q?.trim();
  const propertyIn = { propertyId: { in: picked.length ? picked : allowed } };
  const order = { createdAt: sp.sort === "oldest" ? "asc" : "desc" } as const;
  const ci = "insensitive" as const;
  const common = q ? [
    { ticket: { contains: q, mode: ci } },
    { name: { contains: q, mode: ci } },
    { email: { contains: q, mode: ci } },
    { phone: { contains: q } },
    { property: { name: { contains: q, mode: ci } } },
  ] : [];

  const unread = { propertyId: { in: allowed }, readAt: null };
  const [unreadVisits, unchecked, visitRows, inquiryRows] = await Promise.all([
    prisma.visitRequest.count({ where: unread }),
    prisma.inquiry.count({ where: unread }),
    tab === "visits"
      ? prisma.visitRequest.findMany({ where: { ...propertyIn, ...(q ? { OR: [...common, { unit: { contains: q, mode: ci } }] } : {}) }, orderBy: order, take: 200, select: visitSelect })
      : null,
    tab === "inquiries"
      ? prisma.inquiry.findMany({ where: { ...propertyIn, ...(q ? { OR: common } : {}) }, orderBy: order, take: 200, select: inquirySelect })
      : null,
  ]);

  const tabs = [
    { key: "visits", label: "Scheduled Visits", count: unreadVisits },
    { key: "inquiries", label: "Inquiry", count: unchecked },
  ];

  return (
    <AdminShell role={me.role} name={me.name}>
      <div className="mx-auto max-w-[1500px]">
        <PageHeader title="Inbox" sub="Visit requests and enquiries sent from your public property pages." />

        <nav className="mb-2 flex flex-wrap gap-2" aria-label="Inbox sections">
          {tabs.map((t) => (
            <Link key={t.key} href={`/dashboard/inbox?tab=${t.key}`} className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium ${t.key === tab ? "bg-primary text-primary-foreground" : "bg-background hover:bg-cream"}`}>
              {t.label}
              <span className={`rounded-full px-2 py-0.5 text-xs ${t.key === tab ? "bg-primary-foreground/20" : "bg-cream"}`}>{t.count}</span>
            </Link>
          ))}
        </nav>

        {tab === "visits" ? (
          <>
            <PropertyFilterBar
              placeholder="Search ticket, name, email or property"
              groups={[{ key: "property", label: "Property", options: properties.map((p) => ({ value: p.id, label: p.name })) }]}
              sort={{ key: "sort", defaultValue: "newest", options: SORT_OPTIONS }}
            />
            {/* key: start fresh when the filters change, so the table never shows an old list */}
            <VisitsTable key={JSON.stringify(sp)} visits={(visitRows ?? []).map(toVisit)} />
          </>
        ) : (
          <>
            <PropertyFilterBar
              placeholder="Search ticket, name, email or property"
              groups={[{ key: "property", label: "Property", options: properties.map((p) => ({ value: p.id, label: p.name })) }]}
              sort={{ key: "sort", defaultValue: "newest", options: SORT_OPTIONS }}
            />
            <InquiriesTable key={JSON.stringify(sp)} inquiries={(inquiryRows ?? []).map(toInquiry)} />
          </>
        )}
      </div>
    </AdminShell>
  );
}
