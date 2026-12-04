import Link from "next/link";
import Image from "next/image";
import { Building2, Check, MessageSquare, X } from "lucide-react";
import { Panel } from "@/components/admin/AdminShell";
import { Chip } from "@/app/admin/ui";
import { initialsOf } from "./initials";
import TeamViewAll from "./team-modal";

export const SHADOW = "shadow-[0_1px_4px_rgba(0,0,0,0.06)]";

// Server-rendered building blocks for /dashboard/profile. No state here, so no client JS.

// ---------- Stats ----------
export function StatCard({ label, value, sub, icon: Icon }: { label: string; value: string | number; sub: string; icon: typeof Building2 }) {
  return (
    <Panel className={SHADOW}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-primary"><Icon className="h-4 w-4" /></span>
        {label}
      </div>
      <p className="mt-3 text-3xl font-medium">{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </Panel>
  );
}

// ---------- Account ----------
export function AccountCard({ rows, idNote, title = "Account", note }: { rows: { label: string; value: string }[]; idNote: boolean; title?: string; note?: string }) {
  return (
    <Panel className={SHADOW}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <dl className="space-y-3 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-wrap justify-between gap-2"><dt className="text-muted-foreground">{r.label}</dt><dd className="font-medium">{r.value}</dd></div>
        ))}
      </dl>
      {note ? <p className="mt-4 text-xs text-muted-foreground">{note}</p>
        : idNote && <p className="mt-4 text-xs text-muted-foreground">Only the last 4 characters of your ID number are stored. To change ID details or documents, contact the Super Admin.</p>}
    </Panel>
  );
}

// Checklist
const tick = (done: boolean) => (
  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${done ? "bg-primary text-primary-foreground" : "bg-cream text-muted-foreground"}`}>{done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}</span>
);

export function ChecklistCard({ items, title = "Verification checklist" }: { items: { label: string; done: boolean; sub?: string | null }[]; title?: string }) {
  return (
    <Panel className={SHADOW}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <ul className="space-y-3 text-sm">
        {items.map((i) => (
          <li key={i.label} className="flex gap-3">{tick(i.done)}<div><p className="font-medium">{i.label}</p>{i.sub && <p className="text-xs text-muted-foreground">{i.sub}</p>}</div></li>
        ))}
      </ul>
    </Panel>
  );
}

// KYC status
const STEPS = ["Contact check", "KYC review", "Verified"];

export function KycStatusCard({ updated, doneCount, message, note, noteDate }: { updated: string; doneCount: number; message: string; note: string | null; noteDate: string }) {
  return (
    <Panel className={SHADOW}>
      <h2 className="text-lg font-semibold">KYC Verification status</h2>
      <p className="text-sm text-muted-foreground">Updated {updated}</p>
      <ol className="mt-5 flex items-center gap-3 text-sm">
        {STEPS.map((s, i) => {
          const done = i < doneCount;
          return (
            <li key={s} className={`flex items-center gap-2 ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${done ? "bg-primary text-primary-foreground" : i === doneCount ? "bg-background text-primary ring-2 ring-primary" : "bg-cream text-muted-foreground"}`}>{done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <span className="text-xs">{i + 1}</span>}</span>
              <span className={`whitespace-nowrap ${done ? "font-medium" : "text-muted-foreground"}`}>{s}</span>
              {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i + 1 < doneCount ? "bg-primary" : "bg-foreground/15"}`} />}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 rounded-2xl bg-cream/70 px-4 py-3 text-sm text-muted-foreground">{message}</p>
      {note && <p className="mt-3 rounded-2xl bg-cream px-4 py-3 text-sm">Note from the reviewer ({noteDate}): {note}</p>}
    </Panel>
  );
}

// My properties
export type PropRow = { id: string; href: string; name: string; sub: string; sub2?: string; status: string; good: boolean; inactive?: boolean };

export function PropertiesCard({ rows, total, viewAll, subtitle }: { rows: PropRow[]; total: number; viewAll: string; subtitle?: string }) {
  return (
    <Panel className={SHADOW}>
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="text-lg font-semibold">My properties</h2><p className="text-sm text-muted-foreground">{subtitle ?? `${total} in total`}</p></div>
        <Link href={viewAll} className="text-sm text-primary hover:underline">View all</Link>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No properties yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-foreground/10">
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={p.href} className="flex items-center gap-3 py-3 hover:opacity-80">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-primary"><Building2 className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{p.name}</span><span className="block truncate text-xs text-muted-foreground">{p.sub}</span>{p.sub2 && <span className="block truncate text-xs text-muted-foreground">{p.sub2}</span>}</span>
                <span className="flex shrink-0 flex-wrap justify-end gap-2">{/* <Chip tone={p.good ? "good" : "neutral"}>{p.status}</Chip> */}{p.status && <Chip tone={p.good ? "good" : "neutral"}>{p.status}</Chip>}{p.inactive && <Chip>Inactive</Chip>}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

// My team
export type TeamRow = { id: string; name: string; email: string; phone: string | null; photoPath: string | null; count: number };

function TeamList({ title, rows }: { title: string; rows: TeamRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
      <ul className="space-y-3">
        {rows.map((m) => (
          <li key={m.id} className="flex items-center gap-3 text-sm">
            {/* <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-medium text-primary">{initialsOf(m.name)}</span> */}
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream text-xs font-medium text-primary">
              {m.photoPath ? <Image src={`/api/uploads/${m.photoPath}`} alt={m.name} fill sizes="36px" className="object-cover" /> : initialsOf(m.name)}
            </span>
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{m.name}</span><span className="block truncate text-xs text-muted-foreground">{m.email}</span></span>
            <span className="shrink-0 text-xs text-muted-foreground">{m.count} {m.count === 1 ? "property" : "properties"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const TEAM_PREVIEW = 3;
export function TeamCard({ managers, coOwners }: { managers: TeamRow[]; coOwners: TeamRow[] }) {
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const hasMore = managers.length > TEAM_PREVIEW || coOwners.length > TEAM_PREVIEW;
  return (
    <Panel className={SHADOW}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">My team</h2>
          <p className="text-sm text-muted-foreground">{plural(managers.length, "manager")} · {plural(coOwners.length, "co-owner")}</p>
        </div>
        {hasMore && <TeamViewAll managers={managers} coOwners={coOwners} />}
      </div>
      {managers.length + coOwners.length === 0 ? (
        <p className="text-sm text-muted-foreground">No managers or co-owners yet.</p>
      ) : (
        <div className="space-y-5">
          <TeamList title="Managers" rows={managers.slice(0, TEAM_PREVIEW)} />
          <TeamList title="Co-owners" rows={coOwners.slice(0, TEAM_PREVIEW)} />
        </div>
      )}
    </Panel>
  );
}

// Recent activity
export type ActivityRow = { key: string; verb: string; subject: string; needsAction: boolean; on: string | null; note: string | null };

export function ActivityCard({ rows }: { rows: ActivityRow[] }) {
  return (
    <Panel className={SHADOW}>
      <h2 className="text-lg font-semibold">Recent activity</h2>
      <p className="text-sm text-muted-foreground">What you and your team did lately, and review decisions</p>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nothing yet.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {rows.map((e) => (
            <li key={e.key} className="flex gap-3">
              {tick(!e.needsAction)}
              <div className="min-w-0 text-sm">
                <p>{e.verb} <strong className="font-medium">{e.subject}</strong></p>
                <p className="text-xs text-muted-foreground">{e.on}</p>
                {e.needsAction && e.note && <p className="mt-2 rounded-2xl bg-cream/70 px-3 py-2 text-xs">“{e.note}”</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}


// Manager: what this role can do
export function AccessCard({ items }: { items: { label: string; allowed: boolean }[] }) {
  return (
    <Panel className={SHADOW}>
      <h2 className="text-lg font-semibold">Your access</h2>
      <p className="mb-4 text-sm text-muted-foreground">What this role allows</p>
      <ul className="space-y-3 text-sm">
        {items.map((i) => (
          <li key={i.label} className={`flex gap-3 ${i.allowed ? "" : "text-muted-foreground"}`}>
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cream ${i.allowed ? "text-primary" : "text-muted-foreground"}`}>
              {i.allowed ? <Check className="h-3 w-3" strokeWidth={2.5} /> : <X className="h-3 w-3" strokeWidth={2.5} />}
            </span>
            {i.label}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// Manager: my recent tickets
export type TicketRow = {
  id: string; href: string; title: string; code: string; property: string; priority: string;
  status: string; statusKey: string; with: string; escalated: boolean; date: string;
};

const TICKET_PILL: Record<string, string> = {
  OPEN: "bg-primary/10 text-primary",
  IN_PROGRESS: "bg-amber-100 text-amber-800",
  RESOLVED: "bg-cream text-foreground",
  CLOSED: "bg-cream text-muted-foreground",
};

export function TicketsCard({ rows, raised, resolved, viewAll }: { rows: TicketRow[]; raised: number; resolved: number; viewAll: string }) {
  return (
    <Panel className={SHADOW}>
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="text-lg font-semibold">My recent tickets</h2><p className="text-sm text-muted-foreground">{raised} raised · {resolved} resolved</p></div>
        <Link href={viewAll} className="text-sm text-primary hover:underline">All issues</Link>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">You have not raised any tickets yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((t) => (
            <li key={t.id}>
              <Link href={t.href} className="flex items-start gap-3 rounded-2xl bg-cream/60 px-4 py-3 hover:bg-cream">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{t.title}</span>
                  <span className="block text-xs text-muted-foreground">
                    <span className="font-mono">{t.code}</span> · {t.property} · {t.priority} · with <span className={t.escalated ? "text-destructive" : ""}>{t.with}</span> · {t.date}
                  </span>
                </span>
                <span className={`inline-block shrink-0 rounded-full px-3 py-1 text-xs font-medium ${TICKET_PILL[t.statusKey] ?? "bg-cream"}`}>{t.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}