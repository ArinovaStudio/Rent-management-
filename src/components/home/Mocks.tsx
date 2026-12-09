import { Eye, TrendingUp, Wallet, CheckCircle2, Circle, CalendarDays, Megaphone, Phone, Mail } from "lucide-react";
import { images } from "@/data/properties";

const frame = "rounded-[2rem] bg-card p-5 shadow-soft ring-1 ring-border";

export function DashboardMock() {
  const bars = [40, 62, 48, 75, 58, 88, 70];
  return (
    <div className={frame}>
      <div className="flex items-center justify-between"><p className="font-display font-semibold">Overview · December</p><span className="rounded-full bg-mint px-3 py-1 text-xs font-medium text-primary">Live</span></div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {([[Eye, "Views", "4,218"], [TrendingUp, "Occupancy", "94%"], [Wallet, "Collected", "₹18.4L"]] as const).map(([I, l, v]) => (
          <div key={l} className="rounded-2xl bg-secondary p-4"><I className="h-4 w-4 text-primary" /><p className="mt-3 font-display text-xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-mint p-4">
        <p className="text-xs text-muted-foreground">Property views</p>
        <div className="mt-4 flex h-24 items-end gap-2">{bars.map((h, i) => <div key={i} className="flex-1 rounded-t-lg bg-primary/70" style={{ height: `${h}%` }} />)}</div>
      </div>
    </div>
  );
}

export function ListingMock() {
  return (
    <div className={frame}>
      <div className="flex items-center justify-between"><p className="font-display font-semibold">Listing editor</p><span className="rounded-full bg-blush px-3 py-1 text-xs font-medium">Scheduled · 15 Dec</span></div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[images.hero, images.p1, images.p4].map((s) => <img key={s} src={s} alt="" loading="lazy" className="h-20 w-full rounded-xl object-cover" />)}
      </div>
      <div className="mt-4 space-y-2">
        {[["Title", "Verdant Heights — 3 BHK"], ["Rent", "₹42,000 / month"], ["Units", "6 of 64 available"]].map(([l, v]) => (
          <div key={l} className="flex justify-between rounded-xl bg-secondary px-3 py-2 text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v}</span></div>
        ))}
      </div>
      <div className="mt-4 flex gap-2">{["Publish", "Schedule", "Archive"].map((b, i) => <span key={b} className={`flex-1 rounded-full py-2 text-center text-xs font-medium ${i === 1 ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{b}</span>)}</div>
    </div>
  );
}

export function LeadsMock() {
  const cols = [["New", ["Neha T.", "Karan J."]], ["Viewing", ["Priya S."]], ["Application", ["Arjun K."]], ["Converted", ["Meera L."]]] as const;
  return (
    <div className={frame}>
      <p className="font-display font-semibold">Lead pipeline</p>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {cols.map(([c, ls], i) => (
          <div key={c} className={`rounded-2xl p-2 ${i === 3 ? "bg-mint" : "bg-secondary"}`}>
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{c}</p>
            {ls.map((n) => <div key={n} className="mt-2 rounded-xl bg-card p-2 text-xs font-medium shadow-sm">{n}<p className="mt-1 text-[10px] font-normal text-muted-foreground">Website</p></div>)}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl bg-blush p-3 text-xs"><Phone className="h-3.5 w-3.5 text-primary" />Call logged with Priya · viewing Sat 11 AM</div>
    </div>
  );
}

export function RentMock() {
  return (
    <div className={frame}>
      <p className="font-display font-semibold">Rent & bills</p>
      <div className="mt-4 space-y-2">
        {[["Flat 1204 · Ananya R.", "₹42,000", "Paid"], ["Flat 0803 · Rohit B.", "₹38,000", "Due 5 Dec"], ["Flat 1502 · Sana Q.", "₹42,000", "Paid"], ["Electricity · Block A", "₹1.2L", "Sent"]].map(([n, a, s]) => (
          <div key={n} className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-sm">
            <span className="truncate">{n}</span>
            <span className="flex items-center gap-3"><span className="font-medium">{a}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s === "Paid" ? "bg-mint text-primary" : "bg-blush"}`}>{s}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TasksMock() {
  return (
    <div className={frame}>
      <div className="flex items-center justify-between"><p className="font-display font-semibold">Today's tasks</p><span className="text-xs text-muted-foreground">3 of 5 done</span></div>
      <div className="mt-4 space-y-2">
        {[["Meter readings · Block B", true], ["Lift inspection", true], ["Fix leaking tap · 0803", true], ["Fire safety checklist", false], ["Gym equipment check", false]].map(([t, d]) => (
          <div key={t as string} className="flex items-center gap-3 rounded-xl bg-secondary px-3 py-2.5 text-sm">
            {d ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
            <span className={d ? "text-muted-foreground line-through" : ""}>{t as string}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NoticeMock() {
  return (
    <div className={frame}>
      <p className="flex items-center gap-2 font-display font-semibold"><Megaphone className="h-4 w-4 text-primary" />New announcement</p>
      <div className="mt-4 rounded-2xl bg-secondary p-4 text-sm"><p className="font-medium">Water supply maintenance</p><p className="mt-1 text-muted-foreground">Saturday 10 AM – 2 PM. Please store water in advance.</p></div>
      <div className="mt-3 flex gap-2 text-xs">{[[Mail, "Email"], [Phone, "SMS"]].map(([I, l]) => { const Icon = I as typeof Mail; return <span key={l as string} className="flex items-center gap-1 rounded-full bg-mint px-3 py-1.5 font-medium text-primary"><Icon className="h-3 w-3" />{l as string}</span>; })}<span className="ml-auto self-center text-muted-foreground">→ 64 residents</span></div>
      <div className="mt-4 flex items-center gap-2 rounded-xl bg-blush p-3 text-xs"><CalendarDays className="h-3.5 w-3.5 text-primary" />Gym booked · Sat 7–8 AM · Flat 1204</div>
    </div>
  );
}
