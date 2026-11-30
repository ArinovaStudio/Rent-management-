import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Clock3, Search, Wrench } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/current-user";
import { AdminShell, Panel } from "@/components/admin/AdminShell";
import { Chip } from "@/app/admin/ui";
import { CATEGORY_LABEL, CATEGORIES, PRIORITIES, PRIORITY_LABEL, STATUS_LABEL, issueScope, priorityTone, statusTone, ticketLabel } from "@/lib/issues";
import { applyIssueFilters, type IssueFilterParams } from "@/lib/issue-filter";
import RaiseIssue, { type RaiseProperty } from "./raise-issue";

const ACTIVE = ["OPEN", "IN_PROGRESS"];
const fmtAge = (date: Date) => {
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
  return `${days} ${days === 1 ? "day" : "days"}`;
};
const enc = (params: Record<string, string | undefined>) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (value) query.set(key, value); });
  const text = query.toString();
  return `/dashboard/issues${text ? `?${text}` : ""}`;
};
const activeCount = (status: string) => ACTIVE.includes(status);

export default async function IssuesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; priority?: string; category?: string; propertyId?: string; escalated?: string }> }) {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  const isManager = me.role === "PROPERTY_MANAGER";
  const { q, status, priority, category, propertyId, escalated } = await searchParams;
  const filters: IssueFilterParams = { q, status: !status || status === "active" ? "OPEN,IN_PROGRESS" : status, priority, category };

  const [allIssues, properties] = await Promise.all([
    prisma.issue.findMany({
      where: issueScope(me),
      include: {
        property: { select: { id: true, name: true } }, room: { select: { label: true } }, reportedBy: { select: { name: true } },
        replies: { orderBy: { createdAt: "desc" }, take: 1, include: { author: { select: { name: true, role: true } } } },
        _count: { select: { replies: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    isManager ? prisma.property.findMany({
      where: { managers: { some: { managerId: me.id } } },
      select: { id: true, name: true, ownerId: true, owner: { select: { name: true } }, coOwners: { select: { userId: true, user: { select: { name: true } } } }, rooms: { select: { id: true, label: true, floor: true, allocations: { where: { status: "ACTIVE" }, select: { id: true, fullName: true } } }, orderBy: { createdAt: "asc" } } },
      orderBy: { name: "asc" },
    }) : [],
  ]);

  const filterProperties = await prisma.property.findMany({
    where: me.role === "SUPER_ADMIN"
      ? {}
      : me.role === "PROPERTY_ADMIN"
      ? { ownerId: me.id }
      : { managers: { some: { managerId: me.id } } },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
  const validPropertyId = filterProperties.some((p) => p.id === propertyId) ? propertyId : undefined;

  const raise: RaiseProperty[] = properties.map((p) => ({
    id: p.id, name: p.name,
    recipients: [{ id: p.ownerId, name: p.owner.name, label: "Main owner" }, ...p.coOwners.map((c) => ({ id: c.userId, name: c.user.name, label: "Co-owner" }))],
    rooms: p.rooms.map((r) => ({ id: r.id, label: r.label, floor: r.floor ?? null, residents: r.allocations.map((a) => ({ id: a.id, name: a.fullName })) })),
  }));

  const propertyIssues = validPropertyId ? allIssues.filter((item) => item.property.id === validPropertyId) : allIssues;
  const filtered = applyIssueFilters(propertyIssues, filters);
  const issues = filtered.filter((item) => escalated === "true" ? Boolean(item.escalatedAt) : escalated === "false" ? !item.escalatedAt : true);
  const counts = {
    OPEN: propertyIssues.filter((i) => i.status === "OPEN").length,
    IN_PROGRESS: propertyIssues.filter((i) => i.status === "IN_PROGRESS").length,
    FINISHED: propertyIssues.filter((i) => i.status === "RESOLVED" || i.status === "CLOSED").length,
    active: propertyIssues.filter((i) => activeCount(i.status)).length,
    escalated: propertyIssues.filter((i) => i.escalatedAt && activeCount(i.status)).length,
  };
  const activeIssues = propertyIssues.filter((i) => activeCount(i.status));
  const priorities = PRIORITIES.map((value) => ({ value, count: activeIssues.filter((i) => i.priority === value).length }));
  const categories = CATEGORIES.map((value) => ({ value, count: activeIssues.filter((i) => i.category === value).length })).filter((i) => i.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
  const propertyCounts = new Map<string, number>();
  activeIssues.forEach((i) => propertyCounts.set(i.property.name, (propertyCounts.get(i.property.name) ?? 0) + 1));
  const busiest = [...propertyCounts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 3);
  const maxCategory = Math.max(1, ...categories.map((i) => i.count));
  const maxProperty = Math.max(1, ...busiest.map((i) => i.count));
  const statusTabs = [
    { key: "active", label: "All active", count: counts.active },
    { key: "escalated", label: "Escalated", count: counts.escalated },
    { key: "OPEN", label: "Open", count: counts.OPEN },
    { key: "IN_PROGRESS", label: "In progress", count: counts.IN_PROGRESS },
    { key: "RESOLVED,CLOSED", label: "Resolved & closed", count: counts.FINISHED },
    { key: "all", label: "All", count: propertyIssues.length },
  ];
  const name = me.name ?? "Account";
  const params = { q, status: status ?? "active", priority, category, propertyId: validPropertyId, escalated };
  const scopeLabel = me.role === "SUPER_ADMIN" ? "all properties" : isManager ? "your assigned properties" : "your listed properties";

  return (
    <AdminShell role={me.role} name={name}>
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="text-4xl font-medium tracking-tight">Issues</h1><p className="mt-1 text-sm text-muted-foreground">{counts.active} active across {validPropertyId ? "this property" : scopeLabel}, {counts.escalated} escalated. {propertyIssues.length} tickets in total.</p></div>
          <div className="flex w-full max-w-5xl flex-wrap items-center justify-end gap-2">
            <form action="/dashboard/issues" className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 rounded-full bg-background p-1.5 shadow-sm">
              {status && <input type="hidden" name="status" value={status} />}{escalated && <input type="hidden" name="escalated" value={escalated} />}
              <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" /><input name="q" defaultValue={q} placeholder="Ticket, title or property" aria-label="Search issues" className="min-w-[150px] flex-1 border-0 bg-transparent px-1 py-2 text-sm outline-none" />
              <select name="propertyId" defaultValue={validPropertyId ?? ""} aria-label="Property" className="max-w-44 rounded-full border-0 bg-cream px-3 py-2 text-xs"><option value="">All properties</option>{filterProperties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
              <select name="category" defaultValue={category ?? ""} aria-label="Category" className="max-w-40 rounded-full border-0 bg-cream px-3 py-2 text-xs"><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</select>
              <select name="priority" defaultValue={priority ?? ""} aria-label="Priority" className="max-w-36 rounded-full border-0 bg-cream px-3 py-2 text-xs"><option value="">All priorities</option>{[...PRIORITIES].sort((a, b) => ["URGENT", "HIGH", "MEDIUM", "LOW"].indexOf(a) - ["URGENT", "HIGH", "MEDIUM", "LOW"].indexOf(b)).map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}</select>
              <button className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground">Search</button>
            </form>
            {isManager && <RaiseIssue properties={raise} variant="primary" />}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { title: "Open", count: counts.OPEN, note: "Not picked up yet", color: "bg-primary", bar: "bg-primary", icon: AlertCircle },
            { title: "In progress", count: counts.IN_PROGRESS, note: "Being worked on", color: "bg-amber-500", bar: "bg-amber-500", icon: Wrench },
            { title: "Resolved & closed", count: counts.FINISHED, note: "Finished", color: "bg-emerald-600", bar: "bg-emerald-600", icon: CheckCircle2 },
          ].map((card) => <div key={card.title} className="rounded-3xl bg-background p-4 shadow-sm"><div className="flex items-center gap-2 text-sm text-muted-foreground"><span className={`h-2.5 w-2.5 rounded-full ${card.color}`} />{card.title}</div><p className="mt-1 text-3xl font-semibold">{card.count}</p><div className="my-2 h-1 overflow-hidden rounded-full bg-cream"><div className={`h-full rounded-full ${card.bar}`} style={{ width: `${allIssues.length ? Math.max(5, (card.count / allIssues.length) * 100) : 0}%` }} /></div><p className="text-xs text-muted-foreground">{card.note}</p></div>)}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Panel className="p-4 md:p-5"><h2 className="font-semibold">Priority mix</h2><p className="text-xs text-muted-foreground">Active tickets</p>
            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-cream">{priorities.map((p) => <div key={p.value} className={p.value === "URGENT" ? "bg-rose-600" : p.value === "HIGH" ? "bg-orange-500" : p.value === "MEDIUM" ? "bg-amber-400" : "bg-stone-400"} style={{ width: `${counts.active ? (p.count / counts.active) * 100 : 0}%` }} />)}</div>
            <div className="mt-3 grid grid-cols-2 gap-2">{priorities.map((p) => <div key={p.value} className="rounded-2xl bg-cream/60 px-3 py-2"><span className={`mr-2 inline-block h-2 w-2 rounded-full ${p.value === "URGENT" ? "bg-rose-600" : p.value === "HIGH" ? "bg-orange-500" : p.value === "MEDIUM" ? "bg-amber-400" : "bg-stone-400"}`} /><span className="text-xs text-muted-foreground">{PRIORITY_LABEL[p.value]}</span><strong className="mt-0.5 block text-lg">{p.count}</strong></div>)}</div>
          </Panel>
          <Panel className="p-4 md:p-5"><h2 className="font-semibold">By category</h2><p className="text-xs text-muted-foreground">Active tickets</p>
            <div className="mt-3 space-y-2.5">{categories.length ? categories.map((c) => <div key={c.value}><div className="flex justify-between text-xs"><span>{CATEGORY_LABEL[c.value]}</span><span>{c.count}</span></div><div className="mt-1 h-2 rounded-full bg-cream"><div className="h-full rounded-full bg-primary" style={{ width: `${(c.count / maxCategory) * 100}%` }} /></div></div>) : <p className="py-4 text-sm text-muted-foreground">No active tickets.</p>}</div>
          </Panel>
          <Panel className="p-4 md:p-5"><h2 className="font-semibold">Busiest properties</h2><p className="text-xs text-muted-foreground">Most active tickets</p>
            <div className="mt-3 space-y-2.5">{busiest.length ? busiest.map((p) => <div key={p.name}><div className="flex justify-between gap-3 text-xs"><span className="truncate">{p.name}</span><span>{p.count}</span></div><div className="mt-1 h-2 rounded-full bg-cream"><div className="h-full rounded-full bg-ink" style={{ width: `${(p.count / maxProperty) * 100}%` }} /></div></div>) : <p className="py-4 text-sm text-muted-foreground">No active tickets.</p>}</div>
          </Panel>
        </div>

        <section className="overflow-hidden rounded-[1.75rem] bg-background p-4 shadow-sm md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex flex-wrap gap-1.5" aria-label="Issue status filters">
            {statusTabs.map((tab) => {
                const selected = tab.key === "escalated" ? escalated === "true" : tab.key === (status ?? "active") && !escalated;
                const href = tab.key === "escalated" ? enc({ ...params, status: "active", escalated: "true" }) : enc({ ...params, status: tab.key, escalated: undefined });
                return <Link key={tab.key} href={href} className={`rounded-full px-3 py-2 text-xs ${selected ? "bg-primary text-primary-foreground" : "bg-cream hover:bg-cream/70"}`}>{tab.label} <span className={selected ? "opacity-75" : "text-muted-foreground"}>{tab.count}</span></Link>;
              })}
            </nav>
          </div>
          <p className="my-3 text-xs text-muted-foreground">{issues.length} {issues.length === 1 ? "ticket" : "tickets"}</p>
          {issues.length === 0 ? <p className="rounded-2xl bg-cream/50 p-8 text-center text-sm text-muted-foreground">No issues match these filters.</p> : <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead><tr className="bg-cream/70 text-muted-foreground">{["Ticket", "Property", "Priority", "With", "Age", "Status", ""].map((h) => <th key={h || "open"} className="px-3 py-2.5 font-medium first:rounded-l-xl last:rounded-r-xl">{h}</th>)}</tr></thead>
              <tbody>{issues.map((i) => {
                const age = fmtAge(i.createdAt);
                const pastDue = activeCount(i.status) && Date.now() - i.createdAt.getTime() > 3 * 86_400_000;
                const handle = activeCount(i.status) && (me.role === "SUPER_ADMIN" && Boolean(i.escalatedAt) || me.role === "PROPERTY_ADMIN" && !i.escalatedAt);
                return <tr key={i.id} className="border-b border-border/80 last:border-0 hover:bg-cream/20">
                  <td className="max-w-[330px] px-3 py-3"><Link href={`/dashboard/issues/${i.id}`} className="block truncate font-semibold hover:text-primary">{i.title}</Link><span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{ticketLabel(i)}{i.room ? ` · ${i.room.label}` : ""} · by {i.reportedBy.name}{i._count.replies ? ` · ${i._count.replies} replies` : ""}</span></td>
                  <td className="px-3 py-3"><span className="block font-medium">{i.property.name}</span><span className="text-[10px] text-muted-foreground">{CATEGORY_LABEL[i.category]}</span></td>
                  <td className="px-3 py-3"><Chip tone={priorityTone(i.priority)}>{PRIORITY_LABEL[i.priority]}</Chip></td>
                  <td className={`px-3 py-3 whitespace-nowrap ${i.escalatedAt ? "font-medium text-rose-600" : "text-muted-foreground"}`}>{i.escalatedAt ? "Super Admin" : i.recipientId ? "Co-owner" : "Property Admin"}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{age}{pastDue && <span className="mt-0.5 flex items-center gap-1 text-[10px] text-rose-600"><Clock3 className="h-3 w-3" />past due</span>}</td>
                  <td className="px-3 py-3"><Chip tone={statusTone(i.status)}>{STATUS_LABEL[i.status]}</Chip></td>
                  <td className="px-3 py-3 text-right"><Link href={`/dashboard/issues/${i.id}`} className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium ${handle ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-cream hover:bg-cream/70"}`}>{handle ? "Handle" : "Open"}<ArrowRight className="h-3.5 w-3.5" /></Link></td>
                </tr>;
              })}</tbody>
            </table>
          </div>}
        </section>
      </div>
    </AdminShell>
  );
}
