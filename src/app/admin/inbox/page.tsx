import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/admin";
import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
import PropertyFilterBar from "@/components/admin/PropertyFilterBar";
import { SORT_OPTIONS } from "@/lib/inbox";
import MessagesTable from "./messages-table";

const TABS = [{ key: "rent", label: "Rent" }, { key: "owner", label: "List a Property" }, { key: "partner", label: "Partnerships" }, { key: "press", label: "Press" }];

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string; sort?: string }> }) {
  const me = await requireSuperAdmin();
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "rent";
  const q = sp.q?.trim();
  const ci = "insensitive" as const;

  const [unread, rows] = await Promise.all([
    prisma.contactMessage.groupBy({ by: ["topic"], where: { readAt: null }, _count: { _all: true } }),
    prisma.contactMessage.findMany({
      where: { topic: tab, ...(q ? { OR: [{ ticket: { contains: q, mode: ci } }, { name: { contains: q, mode: ci } }, { email: { contains: q, mode: ci } }, { phone: { contains: q } }] } : {}) },
      orderBy: { createdAt: sp.sort === "oldest" ? "asc" : "desc" },
      take: 200,
    }),
  ]);

  const messages = rows.map((r) => ({
    id: r.id, ticket: r.ticket, name: r.name, email: r.email, phone: r.phone, message: r.message,
    details: (r.details ?? {}) as Record<string, string>,
    createdAt: r.createdAt.toISOString(), read: !!r.readAt,
    respondedAt: r.respondedAt?.toISOString() ?? null,
    response: r.response as { subject: string; message: string } | null,
  }));

  return (
    <AdminShell role={me.role} name={me.name}>
      <div className="mx-auto max-w-[1500px]">
        <PageHeader title="Inbox" sub="Messages sent from your public contact page." />
        <nav className="mb-2 flex flex-wrap gap-2" aria-label="Inbox sections">
          {TABS.map((t) => (
            <Link key={t.key} href={`/admin/inbox?tab=${t.key}`} className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium ${t.key === tab ? "bg-primary text-primary-foreground" : "bg-background hover:bg-cream"}`}>
              {t.label}
              <span className={`rounded-full px-2 py-0.5 text-xs ${t.key === tab ? "bg-primary-foreground/20" : "bg-cream"}`}>{unread.find((u) => u.topic === t.key)?._count._all ?? 0}</span>
            </Link>
          ))}
        </nav>
        <PropertyFilterBar placeholder="Search ticket, name, email or phone" groups={[]} sort={{ key: "sort", defaultValue: "newest", options: SORT_OPTIONS }} />
        <MessagesTable key={JSON.stringify(sp)} inquiries={messages} />
      </div>
    </AdminShell>
  );
}
