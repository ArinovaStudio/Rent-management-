"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Eye, HeartHandshake, Leaf, MapPin, ArrowRight, Search, Wrench, CreditCard, Clock, Phone, Mail, Linkedin, Building2, Users, Quote } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { images } from "@/data/properties";

const timeline = [
  ["2019", "Started in Bengaluru", "Three friends tired of broker fees list their first 12 flats."],
  ["2021", "Tenant portal launches", "Rent, bills and repairs move online for 1,000 residents."],
  ["2023", "Owner platform", "Leads, tasks and announcements for owners and managers."],
  ["2025", "14 cities", "Expansion to Pune, Mumbai, Hyderabad, Goa and more."],
  ["2026", "Buy & sell", "Homes for sale join rentals on the same marketplace."],
];

const values = [
  { icon: ShieldCheck, t: "Verified, always", d: "Every listing is checked before it goes live." },
  { icon: Eye, t: "Radically transparent", d: "Real photos, real prices, no hidden fees." },
  { icon: HeartHandshake, t: "Fair to both sides", d: "Good homes for tenants, good tenants for owners." },
  { icon: Leaf, t: "Built to last", d: "Well-run buildings stay well-loved for years." },
];

type Member = { n: string; r: string; city: string; since: string; bio: string; focus: string[] };
const team: Member[] = [
  { n: "Zara Malik", r: "Co-founder & CEO", city: "Bengaluru", since: "2019", bio: "Ran a family rental business for a decade before starting Urban to fix broker-led renting.", focus: ["Strategy", "Partnerships", "Owner growth"] },
  { n: "Nikhil Shah", r: "Co-founder & CTO", city: "Bengaluru", since: "2019", bio: "Built payments systems at two fintechs; now leads the marketplace and platform engineering.", focus: ["Platform", "Payments", "Security"] },
  { n: "Priya Nair", r: "Head of Operations", city: "Pune", since: "2020", bio: "Oversees verification, field visits and move-ins across all 14 cities.", focus: ["Verification", "Field ops", "Quality"] },
  { n: "Omar Siddiqui", r: "Head of Product", city: "Mumbai", since: "2021", bio: "Shapes the tenant portal and owner dashboard from hundreds of user interviews.", focus: ["Roadmap", "Research", "Portal"] },
  { n: "Ritu Verma", r: "Owner Success", city: "Hyderabad", since: "2022", bio: "Helps owners go from first listing to fully occupied buildings.", focus: ["Onboarding", "Pricing", "Support"] },
  { n: "Arjun Menon", r: "Design Lead", city: "Bengaluru", since: "2021", bio: "Leads the design system behind every screen owners and residents use.", focus: ["Design system", "UX", "Brand"] },
  { n: "Leela Das", r: "Tenant Experience", city: "Pune", since: "2022", bio: "Makes sure repairs get fixed and residents feel heard after move-in.", focus: ["Resident care", "Repairs", "Feedback"] },
  { n: "Kunal Bose", r: "Engineering", city: "Mumbai", since: "2023", bio: "Works on search, listings and the map that powers property discovery.", focus: ["Search", "Maps", "Performance"] },
];

type Office = { c: string; a: string; t: string; x: number; y: number; hours: string; phone: string; team: number };
const offices: Office[] = [
  { c: "Mumbai", a: "Powai, Hiranandani", t: "Regional", x: 24, y: 52, hours: "Mon–Sat · 10–7", phone: "+91 22 4000 2200", team: 34 },
  { c: "Pune", a: "Koregaon Park, Lane 6", t: "Regional", x: 31, y: 58, hours: "Mon–Sat · 10–7", phone: "+91 20 4000 2200", team: 22 },
  { c: "Hyderabad", a: "Gachibowli, Financial District", t: "Regional", x: 47, y: 62, hours: "Mon–Fri · 10–7", phone: "+91 40 4000 2200", team: 18 },
  { c: "Bengaluru", a: "12 Residency Road", t: "HQ", x: 41, y: 79, hours: "Mon–Sat · 9–8", phone: "+91 80 4000 2200", team: 96 },
];

const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");
const press = "transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_oklch(var(--primary)_/_0.45)] active:scale-[0.98]";

function SeekerMock() {
  return (
    <div className="relative h-44 overflow-hidden rounded-2xl bg-secondary p-4">
      <div className="flex items-center gap-2 rounded-full bg-card px-3 py-2 text-xs text-muted-foreground shadow-sm"><Search className="h-3.5 w-3.5 text-primary" />2 BHK in Koramangala</div>
      <div className="mt-3 grid grid-cols-[56px_1fr] gap-3 rounded-xl bg-card p-2 shadow-sm transition duration-500 group-hover:translate-x-1">
        <img src={images.p1} alt="" className="h-14 w-14 rounded-lg object-cover" />
        <div className="min-w-0 space-y-1.5 pt-1"><div className="h-2 w-3/4 rounded bg-foreground/15" /><div className="h-2 w-1/2 rounded bg-foreground/10" /><p className="text-xs font-semibold text-primary">₹32,000/mo</p></div>
      </div>
      <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-medium text-primary-foreground transition duration-500 group-hover:-translate-y-1"><ShieldCheck className="h-3 w-3" />Verified · 0% brokerage</span>
    </div>
  );
}
function OwnerMock() {
  const bars = [40, 62, 48, 75, 66, 88, 94];
  return (
    <div className="h-44 rounded-2xl bg-secondary p-4">
      <div className="flex items-center justify-between"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Occupancy</p><p className="font-display text-lg font-bold text-primary">94%</p></div>
      <div className="mt-3 flex h-20 items-end gap-1.5">
        {bars.map((h, i) => <div key={i} className="flex-1 origin-bottom rounded-t-md bg-primary/70 transition-transform duration-500 group-hover:scale-y-110" style={{ height: `${h}%`, transitionDelay: `${i * 40}ms`, opacity: 0.4 + i * 0.09 }} />)}
      </div>
      <div className="mt-3 flex gap-2 text-[10px]"><span className="rounded-full bg-card px-2 py-1">12 leads</span><span className="rounded-full bg-card px-2 py-1">3 viewings today</span></div>
    </div>
  );
}
function ResidentMock() {
  return (
    <div className="h-44 space-y-2 rounded-2xl bg-secondary p-4">
      {[[CreditCard, "Rent paid · Dec", "₹28,500"], [Wrench, "Tap repair", "Fixed"], [Clock, "Gym booked", "7:00 am"]].map(([I, t, v], i) => {
        const Icon = I as typeof CreditCard;
        return (
          <div key={i} className="flex items-center gap-3 rounded-xl bg-card px-3 py-2 text-xs shadow-sm transition duration-500 group-hover:translate-x-1" style={{ transitionDelay: `${i * 60}ms` }}>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-3.5 w-3.5" /></span>
            <span className="flex-1 font-medium">{t as string}</span><span className="text-primary">{v as string}</span>
          </div>
        );
      })}
    </div>
  );
}

export function AboutSections() {
  const [member, setMember] = useState<Member | null>(null);
  const [office, setOffice] = useState<Office>(offices[3]!);

  return (
    <>
      <section className="mx-4 rounded-[2.5rem] bg-cream px-6 py-24">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
          <div className="flex flex-col">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Our story</p>
            <h2 className="mt-4 text-4xl font-bold md:text-5xl">From 12 flats to 14 cities.</h2>
            <p className="mt-6 text-muted-foreground">We started Urban after one too many brokers, lost deposits and repair requests that went nowhere. The fix wasn't another listings site — it was giving owners, managers and tenants the same tools and the same information.</p>
            <div className="relative mt-8 flex-1 overflow-hidden rounded-3xl">
              <img src={images.p3} alt="One of our first buildings" loading="lazy" className="h-full min-h-56 w-full object-cover" />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-card/95 p-4 backdrop-blur-sm">
                <Quote className="h-4 w-4 text-primary" />
                <p className="mt-1 text-sm">"We wanted renting to feel like checking into a good hotel — clear, fair and looked after."</p>
                <p className="mt-2 text-xs text-muted-foreground">Zara Malik, Co-founder</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[["7 yrs", "Building Urban"], ["₹0", "Brokerage"], ["4.8★", "Resident rating"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-card p-4"><p className="font-display text-xl font-bold text-primary">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>
              ))}
            </div>
          </div>
          <ol className="relative space-y-4 border-l-2 border-primary/20 pl-8">
            {timeline.map(([y, t, d]) => (
              <li key={y} className="relative rounded-2xl bg-card/70 p-5 transition hover:bg-card">
                <span className="absolute -left-[41px] top-6 h-4 w-4 rounded-full bg-primary ring-4 ring-cream" />
                <p className="font-display text-sm font-semibold text-primary">{y}</p>
                <p className="mt-1 font-display text-lg font-semibold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="text-4xl font-bold md:text-5xl">What we stand for</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {values.map((v) => (
            <div key={v.t} className={`group rounded-3xl bg-card p-6 ring-1 ring-border hover:ring-primary/40 ${press}`}>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><v.icon className="h-6 w-6" /></span>
              <p className="mt-8 font-display text-xl font-semibold">{v.t}</p>
              <p className="mt-2 text-sm text-muted-foreground">{v.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="text-4xl font-bold md:text-5xl">One platform, three journeys</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {([[SeekerMock, "Home seekers", "Search, visit and move in — or buy — with no brokerage."], [OwnerMock, "Owners & admins", "List, fill and run properties with real data."], [ResidentMock, "Residents", "Rent, repairs and bookings from one portal."]] as const).map(([M, t, d]) => (
            <div key={t} className={`group rounded-3xl bg-card p-5 ring-1 ring-border hover:ring-primary/40 ${press}`}><M /><p className="mt-6 font-display text-xl font-semibold">{t}</p><p className="mt-2 text-sm text-muted-foreground">{d}</p></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-bold md:text-5xl">The team</h2>
          <Link href="/contact" className="flex items-center gap-2 text-sm font-medium text-primary">We're hiring <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {team.map((m, i) => (
            <button key={m.n} type="button" onClick={() => setMember(m)} className={`group cursor-pointer rounded-3xl bg-card p-5 text-left ring-1 ring-border hover:ring-primary/40 ${press}`}>
              <div className={`grid aspect-square place-items-center rounded-2xl font-display text-4xl font-bold text-primary transition group-hover:scale-[1.02] ${["bg-mint", "bg-blush", "bg-cream"][i % 3]}`}>{initials(m.n)}</div>
              <p className="mt-4 font-semibold">{m.n}</p>
              <p className="text-xs text-muted-foreground">{m.r}</p>
              <p className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-70 transition group-hover:opacity-100">View profile <ArrowRight className="h-3 w-3" /></p>
            </button>
          ))}
        </div>
      </section>

      <Dialog open={!!member} onOpenChange={(o) => !o && setMember(null)}>
        <DialogContent className="max-w-md overflow-hidden rounded-3xl p-0">
          {member && (
            <>
              <div className="grid h-48 place-items-center bg-mint">
                <div className="grid h-28 w-28 place-items-center rounded-full bg-card font-display text-4xl font-bold text-primary shadow-lg">{initials(member.n)}</div>
              </div>
              <div className="p-6">
                <DialogTitle className="font-display text-2xl">{member.n}</DialogTitle>
                <DialogDescription className="text-primary">{member.r}</DialogDescription>
                <p className="mt-4 text-sm text-muted-foreground">{member.bio}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-secondary p-3"><p className="text-xs text-muted-foreground">Based in</p><p className="font-medium">{member.city}</p></div>
                  <div className="rounded-2xl bg-secondary p-3"><p className="text-xs text-muted-foreground">At Urban since</p><p className="font-medium">{member.since}</p></div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">{member.focus.map((f) => <span key={f} className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">{f}</span>)}</div>
                <div className="mt-5 flex gap-2">
                  <a href={`mailto:${member.n.split(" ")[0]!.toLowerCase()}@urban.example`} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"><Mail className="h-4 w-4" />Email</a>
                  <span className="flex flex-1 items-center justify-center gap-2 rounded-full bg-secondary py-2.5 text-sm font-medium"><Linkedin className="h-4 w-4" />LinkedIn</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <section className="mx-4 rounded-[2.5rem] bg-mint px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Where we are</p><h2 className="mt-3 text-4xl font-bold md:text-5xl">Our offices</h2></div>
            <p className="max-w-sm text-sm text-muted-foreground">Four offices, field teams in 14 cities. Drop by for a coffee or book a visit with the local team.</p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-card" data-testid="offices-map">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-primary">
                <defs><pattern id="dots" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.35" fill="currentColor" opacity="0.18" /></pattern></defs>
                <rect width="100" height="100" fill="url(#dots)" />
                <path d="M30 6 L48 4 L62 14 L78 20 L86 34 L72 42 L62 50 L56 64 L48 82 L42 94 L36 84 L28 66 L20 54 L14 40 L22 24 Z" fill="currentColor" opacity="0.08" stroke="currentColor" strokeOpacity="0.25" strokeWidth="0.4" />
                {offices.map((o) => <line key={o.c} x1={offices[3]!.x} y1={offices[3]!.y} x2={o.x} y2={o.y} stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.3" strokeDasharray="1 1" />)}
              </svg>
              {offices.map((o) => {
                const on = o.c === office.c;
                return (
                  <button key={o.c} type="button" aria-label={`${o.c} office`} onMouseEnter={() => setOffice(o)} onClick={() => setOffice(o)} className="absolute -translate-x-1/2 -translate-y-full cursor-pointer" style={{ left: `${o.x}%`, top: `${o.y}%` }}>
                    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium shadow-md transition duration-300 ${on ? "scale-110 bg-primary text-primary-foreground" : "bg-card hover:scale-105"}`}><MapPin className="h-3 w-3" />{o.c}</span>
                    {on && <span className="absolute left-1/2 top-full mt-1 h-3 w-3 -translate-x-1/2 animate-ping rounded-full bg-primary/50" />}
                  </button>
                );
              })}
              <div className="absolute bottom-4 left-4 rounded-2xl bg-card/95 px-4 py-3 text-xs shadow-sm backdrop-blur-sm"><p className="font-semibold">{office.c} {office.t === "HQ" && "· Headquarters"}</p><p className="text-muted-foreground">{office.a}</p></div>
            </div>
            <div className="flex flex-col gap-3">
              {offices.map((o) => {
                const on = o.c === office.c;
                return (
                  <button key={o.c} type="button" onMouseEnter={() => setOffice(o)} onClick={() => setOffice(o)} className={`cursor-pointer rounded-3xl p-5 text-left transition duration-300 ${on ? "bg-card shadow-[0_18px_40px_-24px_oklch(var(--primary)_/_0.5)] ring-1 ring-primary/40" : "bg-card/60 hover:bg-card"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex items-center gap-2 font-display text-lg font-semibold"><Building2 className="h-4 w-4 text-primary" />{o.c}</p>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${o.t === "HQ" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{o.t}</span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{o.a}</p>
                    {on && (
                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-primary" />{o.hours}</span>
                        <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-primary" />{o.phone}</span>
                        <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5 text-primary" />{o.team} people</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/properties" className={`rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground ${press}`}>Browse homes</Link>
            <Link href="/platform" className={`rounded-full bg-card px-6 py-3 text-sm font-medium ${press}`}>For owners</Link>
          </div>
        </div>
      </section>
    </>
  );
}
