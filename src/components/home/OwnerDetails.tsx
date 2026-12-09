"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Bell, Building2, CalendarClock, Camera, CheckCircle2, ClipboardList, FileText,
  Globe2, IndianRupee, LineChart, MessageSquare, ShieldCheck, Smartphone, TrendingUp, Users, Wrench, X, Zap,
} from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { SectionHead, inr } from "@/components/home/shared";
import { images } from "@/data/properties";

/* ---------- 1. Stats strip ---------- */
export function OwnerStats({ stats }: { stats: { properties: number; cities: number; owners: number } }) {
  const s = [
    [String(stats.properties), stats.properties === 1 ? "property listed" : "properties listed", "live on the website now"],
    [String(stats.cities), stats.cities === 1 ? "city covered" : "cities covered", "where tenants can find you"],
    [String(stats.owners), stats.owners === 1 ? "owner on the platform" : "owners on the platform", "listing directly, no broker"],
    ["0%", "brokerage on direct tenants", "you keep the full deposit"],
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] bg-border md:grid-cols-4">
        {s.map(([n, l, sub]) => (
          <div key={l} className="bg-card p-6 md:p-8">
            <p className="font-display text-3xl font-bold text-primary md:text-4xl">{n}</p>
            <p className="mt-2 text-sm font-medium">{l}</p>
            <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* ---------- 2. Bento grid ---------- */
export function OwnerBento() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHead eyebrow="Everything in one place" title="One dashboard. Every part of owning property." text="Here's what you get the moment you list — no extra apps, no spreadsheets, no middlemen." />
      <Reveal className="mt-12 grid auto-rows-[minmax(180px,auto)] gap-4 md:grid-cols-6">
        {/* big listing tile */}
        <div className="relative overflow-hidden rounded-[2rem] bg-mint p-7 md:col-span-4 md:row-span-2">
          <Building2 className="h-6 w-6 text-primary" />
          <h3 className="mt-4 text-2xl font-bold md:text-3xl">Smart listings that sell themselves</h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">Upload photos, add units and pricing. We auto-write the description, suggest a fair rent from nearby data, and publish to every search on Urban.</p>
          <ul className="mt-5 grid max-w-md gap-2 text-sm sm:grid-cols-2">
            {["AI-written description", "Fair-rent suggestion", "Multiple units & floors", "Schedule go-live date"].map((t) => (
              <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />{t}</li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[images.p1, images.p2, images.p3].map((src, i) => (
              <img key={i} src={src} alt="Listing photo" loading="lazy" className="h-24 w-full rounded-2xl object-cover md:h-32" />
            ))}
          </div>
        </div>
        {/* views */}
        <div className="rounded-[2rem] bg-card p-6 shadow-soft md:col-span-2">
          <LineChart className="h-5 w-5 text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">Listing views this week</p>
          <p className="font-display text-4xl font-bold">2,431</p>
          <svg viewBox="0 0 200 50" className="mt-3 h-12 w-full text-primary" aria-hidden>
            <polyline fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" points="0,42 30,36 60,38 90,24 120,28 150,14 200,6" />
          </svg>
        </div>
        {/* leads */}
        <div className="rounded-[2rem] bg-blush p-6 md:col-span-2">
          <Users className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-bold">Lead pipeline</h3>
          <div className="mt-3 space-y-2 text-xs">
            {[["New", 12], ["Visit booked", 5], ["Negotiating", 2], ["Signed", 1]].map(([l, n]) => (
              <div key={l} className="flex items-center justify-between rounded-xl bg-card px-3 py-2"><span>{l}</span><b>{n}</b></div>
            ))}
          </div>
        </div>
        {/* rent */}
        <div className="rounded-[2rem] bg-ink p-6 text-ink-foreground md:col-span-2">
          <IndianRupee className="h-5 w-5" />
          <p className="mt-3 text-sm opacity-70">Collected this month</p>
          <p className="font-display text-4xl font-bold">{inr(412000)}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink-foreground/20"><div className="h-full w-[94%] rounded-full bg-mint" /></div>
          <p className="mt-2 text-xs opacity-70">94% paid · 2 reminders auto-sent</p>
        </div>
        {/* maintenance */}
        <div className="rounded-[2rem] bg-cream p-6 md:col-span-2">
          <Wrench className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-bold">Repairs & tasks</h3>
          <p className="mt-1 text-sm text-muted-foreground">Tenants raise tickets with photos. Assign a vendor, track until fixed.</p>
          <div className="mt-3 flex gap-2 text-xs"><span className="rounded-full bg-card px-3 py-1">3 open</span><span className="rounded-full bg-card px-3 py-1">11 resolved</span></div>
        </div>
        {/* notices */}
        <div className="rounded-[2rem] bg-card p-6 shadow-soft md:col-span-2">
          <Bell className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-bold">Notices & alerts</h3>
          <p className="mt-1 text-sm text-muted-foreground">Send a water-shutdown or rule change to every resident in one tap — by app, SMS and email.</p>
        </div>
        {/* docs */}
        <div className="rounded-[2rem] bg-mint p-6 md:col-span-3">
          <FileText className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-bold">Agreements & documents</h3>
          <p className="mt-1 text-sm text-muted-foreground">Rental agreements, ID proofs, police verification and receipts stored safely per tenant. E-sign from your phone.</p>
        </div>
        {/* team */}
        <div className="rounded-[2rem] bg-blush p-6 md:col-span-3">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h3 className="mt-3 font-bold">Team & permissions</h3>
          <p className="mt-1 text-sm text-muted-foreground">Add a manager, caretaker or accountant. Each sees only what they need — you stay in control.</p>
          <div className="mt-3 flex -space-x-2">{["O", "M", "C", "A"].map((c) => <span key={c} className="grid h-8 w-8 place-items-center rounded-full border-2 border-blush bg-primary text-xs font-bold text-primary-foreground">{c}</span>)}</div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- 3. Profit breakdown ---------- */
export function ProfitBreakdown() {
  const [units, setUnits] = useState(4);
  const [rent, setRent] = useState(25000);
  const yearly = units * rent * 12;
  const vacancyGain = units * rent * 1.1; // ~34 fewer vacant days
  const brokerSaved = units * rent * 0.5;
  const lateFees = yearly * 0.03;
  const total = vacancyGain + brokerSaved + lateFees;
  const rows: [string, string, number][] = [
    ["Fewer empty days", "Fill vacancies ~34 days faster", vacancyGain],
    ["No brokerage", "Tenants find you directly — save half a month per tenant", brokerSaved],
    ["On-time rent", "Auto reminders recover ~3% lost to late or missed rent", lateFees],
  ];
  return (
    <section className="mx-4 rounded-[2.5rem] bg-cream px-6 py-20">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <div>
          <SectionHead eyebrow="Your profit" title="Where the extra money comes from" text="Move the sliders to see a yearly estimate for your property. Numbers are indicative, based on averages from owners on Urban." />
          <div className="mt-8 space-y-6 rounded-3xl bg-card p-6 shadow-soft">
            <label className="block text-sm">
              <span className="flex justify-between"><span>Units you own</span><b>{units}</b></span>
              <input type="range" min={1} max={40} value={units} onChange={(e) => setUnits(+e.target.value)} className="mt-2 w-full accent-primary" />
            </label>
            <label className="block text-sm">
              <span className="flex justify-between"><span>Monthly rent per unit</span><b>{inr(rent)}</b></span>
              <input type="range" min={5000} max={150000} step={1000} value={rent} onChange={(e) => setRent(+e.target.value)} className="mt-2 w-full accent-primary" />
            </label>
            <p className="text-xs text-muted-foreground">Yearly rent roll: <b className="text-foreground">{inr(yearly)}</b></p>
          </div>
        </div>
        <div className="space-y-3">
          {rows.map(([t, d, v]) => (
            <div key={t} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl bg-card p-5">
              <div className="min-w-0"><p className="font-bold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
              <p className="font-display text-xl font-bold text-primary">+{inr(v)}</p>
            </div>
          ))}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl bg-card p-5">
            <div className="min-w-0"><p className="font-bold">Time back</p><p className="text-sm text-muted-foreground">~6 hours a week per property, no more chasing calls</p></div>
            <p className="font-display text-xl font-bold text-primary">{units * 6} hrs/wk</p>
          </div>
          <div className="rounded-3xl bg-primary p-6 text-primary-foreground">
            <p className="text-sm opacity-80">Estimated extra income per year</p>
            <p className="font-display text-5xl font-bold">{inr(total)}</p>
            <p className="mt-2 text-sm opacity-80">Pro plan costs {inr(999 * 12)}/yr — that's about {Math.max(1, Math.round(total / (999 * 12)))}× return.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Feature explainer tabs ---------- */
const tabs = [
  { k: "List", Icon: Camera, img: images.p2, t: "List your property", steps: ["Add photos, floor plan and amenities", "Set rent or sale price — we suggest a fair range", "Choose who can enquire (family, students, working pros)", "Go live on Urban search instantly or on a set date"] },
  { k: "Find tenants", Icon: MessageSquare, img: images.p3, t: "Find the right tenant", steps: ["Verified seekers enquire through chat — your number stays private", "See each lead's profile, budget and move-in date", "Book visits on a shared calendar", "Run tenant verification before you sign"] },
  { k: "Collect rent", Icon: IndianRupee, img: images.p4, t: "Collect rent automatically", steps: ["Monthly invoices go out by themselves", "Tenants pay by UPI, card or bank transfer", "Gentle reminders, then late-fee rules you set", "Download receipts and tax-ready statements"] },
  { k: "Manage", Icon: ClipboardList, img: images.hero, t: "Run day-to-day operations", steps: ["Tenants raise repair tickets with photos", "Assign vendors and track progress", "Send notices to one flat or the whole building", "Renewals and move-outs handled with checklists"] },
  { k: "Grow", Icon: TrendingUp, img: images.p1, t: "See what's working", steps: ["Occupancy, income and expenses at a glance", "Which listings get the most views and leads", "Compare properties side by side", "Export reports for your accountant"] },
] as const;

export function FeatureTabs() {
  const [i, setI] = useState(0);
  const t = tabs[i] ?? tabs[0];
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <SectionHead eyebrow="How each feature works" title="Your property journey, step by step" />
      <div className="mt-10 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((x, n) => (
          <button key={x.k} type="button" onClick={() => setI(n)} className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${n === i ? "bg-primary text-primary-foreground" : "bg-mint text-foreground"}`}>
            <x.Icon className="h-4 w-4" />{x.k}
          </button>
        ))}
      </div>
      <div className="mt-6 grid items-center gap-8 rounded-[2.5rem] bg-card p-6 shadow-soft md:grid-cols-2 md:p-10">
        <div>
          <h3 className="text-3xl font-bold">{t.t}</h3>
          <ol className="mt-6 space-y-4">
            {t.steps.map((s, n) => (
              <li key={s} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint text-sm font-bold text-primary">{n + 1}</span><span className="pt-1">{s}</span></li>
            ))}
          </ol>
        </div>
        <img src={t.img} alt={t.t} loading="lazy" className="h-72 w-full rounded-3xl object-cover md:h-96" />
      </div>
    </section>
  );
}

/* ---------- 5. Comparison ---------- */
export function OwnerCompare() {
  const rows = [
    ["Brokerage fee", "1–2 months' rent", "₹0 on direct tenants"],
    ["Time to fill a vacancy", "~52 days", "~18 days"],
    ["Rent tracking", "Notebook / spreadsheets", "Automatic with receipts"],
    ["Tenant verification", "Do it yourself", "Built in"],
    ["Repairs", "Phone calls & WhatsApp", "Tickets with status"],
    ["Visibility into income", "End of year", "Live dashboard"],
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHead eyebrow="Compare" title="Urban vs the old way" />
      <Reveal className="mt-10 overflow-hidden rounded-[2rem] border border-border bg-card">
        <div className="grid grid-cols-3 bg-mint px-5 py-4 text-sm font-bold"><span /><span>Broker / offline</span><span className="text-primary">Urban Real Estate</span></div>
        {rows.map(([a, b, c]) => (
          <div key={a} className="grid grid-cols-3 gap-3 border-t border-border px-5 py-4 text-sm">
            <span className="font-medium">{a}</span>
            <span className="flex items-start gap-2 text-muted-foreground"><X className="mt-0.5 h-4 w-4 shrink-0" />{b}</span>
            <span className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{c}</span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* ---------- 6. Who it's for + trust ---------- */
export function OwnerTypes() {
  const types = [
    [Building2, "Single flat owners", "Rent out your one home without a broker."],
    [Users, "PG & co-living", "Beds, rooms, meals and notices in one view."],
    [Globe2, "NRI owners", "Manage from abroad — rent lands in your account."],
    [Zap, "Builders & portfolios", "Dozens of units, teams and reports."],
  ] as const;
  const trust = [
    [BadgeCheck, "Verified tenants", "ID + background checks"],
    [ShieldCheck, "Private number", "Chat without sharing your phone"],
    [CalendarClock, "Support 7 days", "Real people, Hindi & English"],
    [Smartphone, "Mobile app", "Everything from your phone"],
  ] as const;
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHead eyebrow="Made for every owner" title="Whatever you own, it fits" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {types.map(([I, t, d]) => (
          <Reveal key={t} className="rounded-3xl bg-mint p-6"><I className="h-6 w-6 text-primary" /><h3 className="mt-4 font-bold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></Reveal>
        ))}
      </div>
      <div className="mt-4 grid gap-4 rounded-[2rem] bg-ink p-6 text-ink-foreground sm:grid-cols-2 lg:grid-cols-4">
        {trust.map(([I, t, d]) => (
          <div key={t} className="flex items-start gap-3"><I className="h-5 w-5 shrink-0" /><div><p className="font-bold">{t}</p><p className="text-sm opacity-70">{d}</p></div></div>
        ))}
      </div>
      <Link href="/platform" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary">Explore the full platform <ArrowRight className="h-4 w-4" /></Link>
    </section>
  );
}
