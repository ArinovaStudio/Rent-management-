import Link from "next/link";
import type { Role } from "@prisma/client";
import { ArrowRight, Check, Clock3, FileText, Info, Search, ShieldAlert, ShieldCheck, UserRoundCheck, X } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/admin";
import type { VerificationStatusValue } from "@/lib/owner-status";
import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
import { Chip, toneFor } from "../ui";

const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  PROPERTY_ADMIN: "Property Admin",
  PROPERTY_MANAGER: "Property Manager",
};

const STATUSES: { status: VerificationStatusValue; label: string; note: string; dot: string; bar: string; icon: typeof Clock3 }[] = [
  { status: "CONTACT_PENDING", label: "Contact check", note: "Verifying email", dot: "bg-stone-400", bar: "bg-stone-400", icon: UserRoundCheck },
  { status: "KYC_PENDING", label: "In review", note: "Waiting for you", dot: "bg-primary", bar: "bg-primary", icon: Clock3 },
  { status: "NEEDS_MORE_INFO", label: "Needs info", note: "Waiting on owner", dot: "bg-amber-500", bar: "bg-amber-500", icon: Info },
  { status: "VERIFIED", label: "Verified", note: "Can add properties", dot: "bg-emerald-600", bar: "bg-emerald-600", icon: ShieldCheck },
  { status: "REJECTED", label: "Rejected", note: "Not verified", dot: "bg-rose-600", bar: "bg-rose-600", icon: X },
  { status: "RESTRICTED", label: "Restricted", note: "Account limited", dot: "bg-ink", bar: "bg-ink", icon: ShieldAlert },
];

const FILTERS: { key: string; label: string; status?: VerificationStatusValue }[] = [
  { key: "all", label: "All" },
  { key: "contact", label: "Contact check", status: "CONTACT_PENDING" },
  { key: "review", label: "In review", status: "KYC_PENDING" },
  { key: "info", label: "Needs info", status: "NEEDS_MORE_INFO" },
  { key: "verified", label: "Verified", status: "VERIFIED" },
  { key: "rejected", label: "Rejected", status: "REJECTED" },
  { key: "restricted", label: "Restricted", status: "RESTRICTED" },
];

const ID_LABEL: Record<string, string> = { AADHAAR: "Aadhaar", PAN: "PAN", PASSPORT: "Passport", VOTER_ID: "Voter ID", DRIVING_LICENSE: "Driving licence" };
const DATE_FORMAT = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

export default async function KycQueue({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string }> }) {
  const me = await requireSuperAdmin();
  const { filter, q } = await searchParams;
  const active = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];
  const search = q?.trim() ?? "";
  const profiles = await prisma.ownerProfile.findMany({
    where: {
      ...(active.status ? { verificationStatus: active.status } : {}),
      ...(search ? { OR: [{ legalName: { contains: search, mode: "insensitive" } }, { user: { email: { contains: search, mode: "insensitive" } } }] } : {}),
    },
    include: { user: { select: { email: true, emailVerifiedAt: true, role: true } }, documents: { select: { id: true } } },
    orderBy: [{ onboardingCompletedAt: "desc" }, { createdAt: "desc" }],
  });
  const counts = await prisma.ownerProfile.groupBy({ by: ["verificationStatus"], _count: { _all: true } });
  const countByStatus = Object.fromEntries(counts.map((item) => [item.verificationStatus, item._count._all])) as Record<VerificationStatusValue, number>;
  const total = counts.reduce((sum, item) => sum + item._count._all, 0);
  const name = me.name ?? "Admin";

  return (
    <AdminShell role={me.role} name={name}>
      <PageHeader title="KYC reviews" sub={`${countByStatus.KYC_PENDING ?? 0} owners are waiting for verification. ${total} accounts in total.`} action={
        <form action="/admin/kyc" className="flex w-full max-w-md items-center gap-2 rounded-full bg-background p-1.5 shadow-sm">
          {filter && <input type="hidden" name="filter" value={filter} />}
          <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
          <input name="q" defaultValue={search} placeholder="Search by name or email" aria-label="Search by name or email" className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2 text-sm outline-none focus:ring-0" />
          <button className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Search</button>
        </form>
      } />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {STATUSES.map((item) => {
          const selected = active.status === item.status;
          return <Link key={item.status} href={`/admin/kyc?filter=${FILTERS.find((f) => f.status === item.status)?.key}${search ? `&q=${encodeURIComponent(search)}` : ""}`} className={`rounded-3xl bg-background p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${selected ? "ring-2 ring-primary" : "ring-1 ring-black/5"}`}>
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />{item.label}</div>
            <p className="mt-1 text-3xl font-semibold">{countByStatus[item.status] ?? 0}</p>
            <div className="my-2 h-1.5 overflow-hidden rounded-full bg-cream"><div className={`h-full rounded-full ${item.bar}`} style={{ width: `${total ? Math.max(8, ((countByStatus[item.status] ?? 0) / total) * 100) : 0}%` }} /></div>
            <p className="text-xs text-muted-foreground">{item.note}</p>
          </Link>;
        })}
      </div>

      <section className="overflow-hidden rounded-[1.75rem] bg-background p-4 shadow-sm md:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Filter KYC reviews" className="flex flex-wrap gap-2">
            {FILTERS.map((item) => {
              const count = item.status ? countByStatus[item.status] ?? 0 : total;
              const selected = active.key === item.key;
              return <Link key={item.key} href={`/admin/kyc?filter=${item.key}${search ? `&q=${encodeURIComponent(search)}` : ""}`} className={`rounded-full px-3.5 py-2 text-sm transition-colors ${selected ? "bg-primary text-primary-foreground" : "bg-cream hover:bg-cream/70"}`}>
                {item.label} <span className={selected ? "opacity-75" : "text-muted-foreground"}>{count}</span>
              </Link>;
            })}
          </nav>
          <span className="px-2 text-sm text-muted-foreground">{profiles.length} shown</span>
        </div>

        {profiles.length === 0 ? <div className="rounded-2xl bg-cream/50 p-8 text-center text-sm text-muted-foreground">{search ? "No accounts match your search." : "Nothing here yet."}</div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead><tr className="bg-cream/70 text-xs text-muted-foreground">
                {["Applicant", "Account", "Identity", "Docs", "Submitted", "Status", ""].map((heading) => <th key={heading || "action"} className="px-3 py-3 font-medium first:rounded-l-2xl last:rounded-r-2xl">{heading}</th>)}
              </tr></thead>
              <tbody>
                {profiles.map((p) => {
                  const submitted = p.onboardingCompletedAt;
                  const ageDays = submitted ? Math.max(0, Math.floor((Date.now() - submitted.getTime()) / 86_400_000)) : null;
                  const documentCount = p.documents.length;
                  const actionLabel = p.verificationStatus === "KYC_PENDING" ? "Review" : "Open";
                  return <tr key={p.id} className="border-b border-border/80 last:border-0 hover:bg-cream/20">
                    <td className="px-3 py-3"><div className="flex min-w-[210px] items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream font-medium text-muted-foreground">{p.legalName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>
                      <span className="min-w-0"><span className="block truncate font-medium">{p.legalName}</span><span className="block truncate text-xs text-muted-foreground">{p.user.email}</span></span>
                    </div></td>
                    <td className="px-3 py-3"><span className="block">{p.accountType === "COMPANY" ? "Company" : "Individual"}</span><span className="block text-xs text-muted-foreground">{ROLE_LABEL[p.user.role]}</span>{p.city && <span className="block text-xs text-muted-foreground">{p.city}</span>}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{p.idType ? `${ID_LABEL[p.idType]} · ${p.idNumberMasked ?? "—"}` : "—"}</td>
                    <td className="px-3 py-3"><span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${documentCount ? "text-muted-foreground" : "text-rose-600"}`}><FileText className="h-4 w-4" />{documentCount}</span></td>
                    <td className="px-3 py-3 whitespace-nowrap">{submitted ? <>{ageDays === 0 ? "Today" : `${ageDays} ${ageDays === 1 ? "day" : "days"} ago`}<span className="block text-xs text-muted-foreground">{DATE_FORMAT.format(submitted)}</span>{ageDays !== null && ageDays >= 7 && p.verificationStatus === "KYC_PENDING" && <span className="mt-1 inline-flex items-center gap-1 text-xs text-rose-600"><Clock3 className="h-3 w-3" />overdue</span>}</> : <span className="text-muted-foreground">Not submitted</span>}</td>
                    <td className="px-3 py-3"><Chip tone={toneFor(p.verificationStatus)}>{({ CONTACT_PENDING: "Contact verification pending", KYC_PENDING: "KYC review pending", NEEDS_MORE_INFO: "More information needed", VERIFIED: "Verified", REJECTED: "Rejected", RESTRICTED: "Restricted" } as const)[p.verificationStatus]}</Chip></td>
                    <td className="px-3 py-3 text-right"><Link href={`/admin/kyc/${p.id}`} className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium ${p.verificationStatus === "KYC_PENDING" ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-cream hover:bg-cream/70"}`}>{actionLabel}<ArrowRight className="h-3.5 w-3.5" /></Link></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
