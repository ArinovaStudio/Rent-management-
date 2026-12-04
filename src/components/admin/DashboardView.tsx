"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertCircle, ArrowRight, BedDouble, Building2, CheckCircle2, ClipboardCheck, Plus, ShieldCheck, Wallet } from "lucide-react";
// import { Chip } from "@/app/admin/ui"; // only used by the Status column, which is off now
import { Panel } from "@/components/admin/AdminShell";
import type { DashboardData } from "@/lib/dashboard-data";

const PRIMARY = "oklch(0.42 0.085 158)";
const INK = "oklch(0.14 0 0)";
const CREAM = "oklch(0.96 0.018 85)";
const PALETTE = [PRIMARY, INK, "oklch(0.75 0.06 85)", "oklch(0.62 0.07 158)", "oklch(0.85 0.03 85)"];
// const PROPERTY_STATUS: Record<string, string> = { PENDING: "Pending", NEEDS_MORE_INFO: "More info", APPROVED: "Live", REJECTED: "Rejected" };
// const STATUS_TONE = (s: string) => s === "APPROVED" ? "good" as const : ["REJECTED"].includes(s) ? "bad" as const : "neutral" as const;
const money = (value: number) => `₹${Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value)}`;

export default function DashboardView({ name, role, data, propertyBase, canAddProperty }: { name: string; role: string; data: DashboardData; propertyBase: string; canAddProperty: boolean }) {
  const isSuper = role === "SUPER_ADMIN";
  const attention = data.attention;
  const summary = [
    { label: "Total properties", value: data.properties, icon: Building2, note: `${data.liveListings} live` },
    { label: "Active residents", value: data.residents, icon: BedDouble, note: `${data.occupancy}% occupancy` },
    { label: "Occupancy", value: `${data.occupancy}%`, icon: CheckCircle2, note: `${data.residents}/${data.capacity} beds` },
    { label: "Rent collected (this month)", value: money(data.rentThisMonth), icon: Wallet, note: "Paid rent" },
  ];
  const topCity = data.cities[0];
  const monthName = new Date().toLocaleDateString("en-IN", { month: "long" });

  return <div className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Welcome back, {name.split(" ")[0] || "Admin"}!</h1><p className="mt-1 text-sm text-muted-foreground">{/* {isSuper ? `${attention?.propertyApprovals ?? 0} items are waiting for your review.` : "Your property portfolio at a glance."} */}{isSuper ? `${attention?.kycReviews ?? 0} items are waiting for your review.` : "Your property portfolio at a glance."}</p></div>
      <div className="flex flex-wrap gap-2">
        {/* {isSuper && <Link href="/admin/approvals" className="inline-flex items-center gap-2 rounded-full bg-background px-4 py-2.5 text-sm shadow-sm hover:bg-cream">Property approvals <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{attention?.propertyApprovals ?? 0}</span></Link>} */}
        {canAddProperty && <Link href={`${propertyBase}/new`} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:bg-ink"><Plus className="h-4 w-4" />Add property</Link>}
      </div>
    </div>

    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {summary.map((item) => <Panel key={item.label} className="p-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><item.icon className="h-5 w-5" /></span><div className="min-w-0"><p className="truncate text-xs text-muted-foreground">{item.label}</p><p className="text-2xl font-semibold">{typeof item.value === "number" ? item.value.toLocaleString("en-IN") : item.value}</p></div></div><div className="mt-3 rounded-full bg-cream px-3 py-1 text-right text-[10px] text-muted-foreground">{item.note}</div></Panel>)}
    </div>

    <div className={`grid gap-4 ${attention ? "xl:grid-cols-[1.45fr_.8fr_.9fr]" : "xl:grid-cols-[1.5fr_.9fr]"}`}>
      <Panel className="min-w-0 p-4 md:p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">Rent collection</h2><p className="text-xs text-muted-foreground">Last 6 months, from the Payment Ledger</p></div><div className="flex gap-3 text-[10px]"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-primary" />Collected</span><span className="flex items-center gap-1.5 text-muted-foreground"><i className="h-2 w-2 rounded-full bg-amber-300" />Unpaid</span></div></div>
        <div className="mt-4 h-56"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}><CartesianGrid vertical={false} stroke={CREAM} /><XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} /><YAxis tickLine={false} axisLine={false} fontSize={10} width={48} tickFormatter={(v) => money(Number(v))} /><Tooltip formatter={(v) => [money(Number(v)), ""]} contentStyle={{ borderRadius: 14, border: "none" }} /><Area type="monotone" dataKey="collected" name="Collected" stroke={PRIMARY} fill={PRIMARY} fillOpacity={0.14} strokeWidth={2.5} /><Area type="monotone" dataKey="unpaid" name="Unpaid" stroke="oklch(0.75 0.06 85)" fill="none" strokeDasharray="4 4" strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
        <p className="text-[10px] text-muted-foreground">{monthName} collected: <strong className="text-foreground">{money(data.rentThisMonth)}</strong></p>
      </Panel>
      <Panel className="min-w-0 p-4 md:p-5"><h2 className="font-semibold">Property types</h2><p className="text-xs text-muted-foreground">Distribution</p>
        {data.propertyTypes.length ? <><div className="relative mt-2 h-40"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.propertyTypes} dataKey="value" nameKey="name" innerRadius={48} outerRadius={70} paddingAngle={2}>{data.propertyTypes.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 14, border: "none" }} /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-1"><span className="text-2xl font-semibold">{data.properties}</span></div></div><ul className="space-y-1.5 text-xs">{data.propertyTypes.map((t, i) => <li key={t.name} className="flex items-center gap-2"><i className="h-2 w-2 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />{t.name}<span className="ml-auto font-medium">{t.value}</span></li>)}</ul></> : <p className="py-14 text-center text-sm text-muted-foreground">No properties yet.</p>}
      </Panel>
      {attention && <Panel className="flex flex-col p-4 md:p-5"><h2 className="font-semibold">Needs your attention</h2><p className="text-xs text-muted-foreground">Review queues</p><div className="mt-3 flex flex-1 flex-col gap-3">
        {/* <Attention href="/admin/approvals" title="Property approvals" value={attention.propertyApprovals} note={`of ${data.properties} listings`} icon={<Building2 className="h-4 w-4" />} /> */}
        <Attention href="/admin/kyc" title="KYC reviews" value={attention.kycReviews} note="owners waiting" icon={<ShieldCheck className="h-5 w-5" />} />
        {/* Open issues card removed for Super Admin (not needed):
        <Attention href="/dashboard/issues?status=active" title="Open issues" value={data.openIssueCount} note="across all properties" icon={<Inbox className="h-5 w-5" />} /> */}
        <Attention href="/dashboard/issues?status=active&escalated=true" title="Escalated issues" value={attention.escalatedIssues} note={`of ${data.openIssueCount} open issues`} icon={<AlertCircle className="h-5 w-5" />} urgent />
      </div></Panel>}
    </div>

    <div className="grid items-stretch gap-4 xl:grid-cols-[.85fr_1.3fr_1fr]">
      <Panel className="p-4 md:p-5"><h2 className="font-semibold">Occupancy by city</h2><p className="text-xs text-muted-foreground">Live property occupancy</p>
        {data.cities.length ? <><div className="mt-4 h-40"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.cities} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}><XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={9} interval={0} tickFormatter={(v: string) => v.length > 8 ? `${v.slice(0, 8)}…` : v} /><YAxis hide allowDecimals={false} domain={[0, 100]} /><Tooltip formatter={(v) => [`${Number(v)}%`, "Occupancy"]} contentStyle={{ borderRadius: 14, border: "none" }} /><Bar dataKey="value" name="Occupancy" fill={PRIMARY} radius={[8, 8, 0, 0]}>{data.cities.map((_, i) => <Cell key={i} fill={i === 0 ? PRIMARY : "oklch(0.85 0.05 158)"} />)}</Bar></BarChart></ResponsiveContainer></div><p className="mt-1 text-xs text-muted-foreground">{topCity ? <>Highest: <strong className="text-foreground">{topCity.name}</strong> at {topCity.value}%</> : null}</p></> : <p className="py-12 text-sm text-muted-foreground">No city data yet.</p>}
      </Panel>
      <Panel className="min-w-0 p-4 md:p-5"><div className="mb-3 flex items-center justify-between"><div><h2 className="font-semibold">Recent properties</h2><p className="text-xs text-muted-foreground">Latest listings</p></div><Link href={propertyBase} className="text-xs font-medium text-primary hover:underline">View all</Link></div>
        {data.recentProperties.length ? <div className="overflow-x-auto"><table className="w-full min-w-[320px] text-left text-xs"><thead><tr className="bg-cream/70 text-muted-foreground">{["Property", "Occupancy"].map((h) => <th key={h} className="px-2.5 py-2 font-medium first:rounded-l-lg last:rounded-r-lg">{h}</th>)}</tr></thead><tbody>{data.recentProperties.map((p) => <tr key={p.id} className="border-b border-cream last:border-0"><td className="max-w-52 px-2.5 py-2.5"><Link href={`${propertyBase}/${p.id}`} className="block truncate font-medium hover:text-primary">{p.name}</Link><span className="text-[10px] text-muted-foreground">{p.type} · {p.city} · added {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span></td>{/* <td className="px-2.5 py-2.5"><Chip tone={STATUS_TONE(p.status)}>{PROPERTY_STATUS[p.status] ?? p.status}</Chip></td> */}<td className="whitespace-nowrap px-2.5 py-2.5 text-muted-foreground">{p.residents}/{p.capacity}</td></tr>)}</tbody></table></div> : <p className="py-8 text-sm text-muted-foreground">No properties yet.</p>}
      </Panel>
      <Panel className="p-4 md:p-5"><div className="mb-3 flex items-center justify-between"><div><h2 className="font-semibold">Open issues</h2><p className="text-xs text-muted-foreground">{data.openIssueCount} open{attention ? ` · ${attention.escalatedIssues} escalated` : ""}</p></div><Link href="/dashboard/issues" className="text-xs font-medium text-primary hover:underline">View all</Link></div>
        {data.openIssues.length ? <ul className="space-y-2">{data.openIssues.map((issue) => <li key={issue.id}><Link href={`/dashboard/issues/${issue.id}`} className="flex items-center gap-3 rounded-2xl bg-cream/60 px-3 py-3 hover:bg-cream"><span className={`h-2 w-2 shrink-0 rounded-full ${issue.priority === "URGENT" ? "bg-rose-600" : issue.priority === "HIGH" ? "bg-orange-500" : issue.priority === "MEDIUM" ? "bg-amber-400" : "bg-stone-400"}`} /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium">{issue.title}</span><span className="block truncate text-[10px] text-muted-foreground">{issue.property} · {new Date(issue.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span></span><span className="text-[10px] font-medium text-muted-foreground">{issue.priority.toLowerCase()}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /></Link></li>)}</ul> : <p className="py-8 text-sm text-muted-foreground">No open issues.</p>}
      </Panel>
    </div>
  </div>;
}

// Old Attention card (flat cream box + a progress bar that meant nothing) is kept commented at the bottom of this file.
function Attention({ href, title, value, note, icon, urgent = false }: { href: string; title: string; value: number; note: string; icon: ReactNode; urgent?: boolean }) {
  const tone = value > 0 ? (urgent ? "bg-rose-100 text-rose-700" : "bg-primary/10 text-primary") : "bg-cream text-muted-foreground";
  const bar = value > 0 ? (urgent ? "bg-rose-500" : "bg-primary") : "bg-primary";
  return <Link href={href} className="group flex flex-1 flex-col justify-center gap-3 rounded-2xl bg-cream/70 px-4 py-3 transition hover:bg-cream"><div className="flex items-center gap-3"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tone}`}>{icon}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{title}</span><span className="block truncate text-xs text-muted-foreground">{note}</span></span><strong className="text-2xl font-semibold">{value}</strong><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" /></div><div className="h-1.5 rounded-full bg-background"><div className={`h-full rounded-full ${bar}`} style={{ width: `${value ? Math.max(8, Math.min(100, value * 12)) : 0}%` }} /></div></Link>;
}
// function AttentionOld({ href, title, value, note, icon }: { href: string; title: string; value: number; note: string; icon: ReactNode }) {
//   return <Link href={href} className="block rounded-2xl bg-cream/60 p-3 transition hover:bg-cream"><div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}{title}</div><div className="mt-1 flex items-end justify-between"><strong className="text-xl">{value}</strong><span className="text-[10px] text-muted-foreground">{note}</span></div><div className="mt-2 h-1.5 rounded-full bg-background"><div className="h-full rounded-full bg-primary" style={{ width: `${value ? Math.max(8, Math.min(100, value * 12)) : 0}%` }} /></div></Link>;
// }
