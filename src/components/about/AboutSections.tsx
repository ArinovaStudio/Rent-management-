"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Eye, HeartHandshake, Leaf, MapPin, ArrowRight, Search, Wrench, CreditCard, Clock, Phone, Mail, ExternalLink, Building2, Users, Quote } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { images } from "@/data/properties";
import type { Member, Office, Story } from "@/lib/about-settings";

const values = [
  { icon: ShieldCheck, t: "Verified, always", d: "Every listing is checked before it goes live." },
  { icon: Eye, t: "Radically transparent", d: "Real photos, real prices, no hidden fees." },
  { icon: HeartHandshake, t: "Fair to both sides", d: "Good homes for tenants, good tenants for owners." },
  { icon: Leaf, t: "Built to last", d: "Well-run buildings stay well-loved for years." },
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

// Google map of one office. It follows the hovered pill after a short pause,
// so moving the mouse across many pills does not load many maps.
function OfficeMap({ office }: { office: Office }) {
  const query = office.map || `${office.address}, ${office.city}`;
  const [shown, setShown] = useState(query);
  useEffect(() => {
    const timer = setTimeout(() => setShown(query), 300);
    return () => clearTimeout(timer);
  }, [query]);
  return <iframe key={shown} title="Office location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(shown)}&z=14&output=embed`} className="absolute inset-0 h-full w-full border-0" />;
}

export function AboutSections({ story, team, offices, cities }: { story: Story; team: Member[]; offices: Office[]; cities: string }) {
  const [member, setMember] = useState<Member | null>(null);
  const [active, setActive] = useState(() => Math.max(0, offices.findIndex((o) => o.hq)));
  const office = offices[active];

  return (
    <>
      <section className="mx-4 rounded-[2.5rem] bg-cream px-6 py-24">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
          <div className="flex flex-col">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{story.eyebrow}</p>
            <h2 className="mt-4 text-4xl font-bold md:text-5xl">{story.heading}</h2>
            <p className="mt-6 text-muted-foreground">{story.text}</p>
            <div className="relative mt-8 min-h-56 flex-1 overflow-hidden rounded-3xl">
              {story.image
                ? <Image src={`/api/uploads/${story.image}`} alt={story.heading} fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
                : <img src={images.p3} alt="One of our first buildings" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
              {story.quote && (
                <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-card/95 p-4 backdrop-blur-sm">
                  <Quote className="h-4 w-4 text-primary" />
                  <p className="mt-1 text-sm">"{story.quote}"</p>
                  <p className="mt-2 text-xs text-muted-foreground">{story.quoteBy}</p>
                </div>
              )}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {story.facts.filter((f) => f.value).map((f, i) => (
                <div key={i} className="rounded-2xl bg-card p-4"><p className="font-display text-xl font-bold text-primary">{f.value}</p><p className="text-xs text-muted-foreground">{f.label}</p></div>
              ))}
            </div>
          </div>
          <ol className="relative space-y-4 border-l-2 border-primary/20 pl-8">
            {story.timeline.map(({ year: y, title: t, text: d }, i) => (
              <li key={i} className="relative rounded-2xl bg-card/70 p-5 transition hover:bg-card">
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

      {team.length > 0 && <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-bold md:text-5xl">The team</h2>
          <Link href="/contact" className="flex items-center gap-2 text-sm font-medium text-primary">We're hiring <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {team.map((m, i) => (
            <button key={i} type="button" onClick={() => setMember(m)} className={`group cursor-pointer rounded-3xl bg-card p-5 text-left ring-1 ring-border hover:ring-primary/40 ${press}`}>
              <div className={`relative grid aspect-square place-items-center overflow-hidden rounded-2xl font-display text-4xl font-bold text-primary transition group-hover:scale-[1.02] ${["bg-mint", "bg-blush", "bg-cream"][i % 3]}`}>{m.photo ? <Image src={`/api/uploads/${m.photo}`} alt={m.name} fill sizes="(min-width: 768px) 250px, 50vw" className="object-cover" /> : initials(m.name)}</div>
              <p className="mt-4 font-semibold">{m.name}</p>
              <p className="text-xs text-muted-foreground">{m.role}</p>
              <p className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-70 transition group-hover:opacity-100">View profile <ArrowRight className="h-3 w-3" /></p>
            </button>
          ))}
        </div>
      </section>}

      <Dialog open={!!member} onOpenChange={(o) => !o && setMember(null)}>
        <DialogContent className="max-w-md overflow-hidden rounded-3xl p-0">
          {member && (
            <>
              <div className="grid h-48 place-items-center bg-mint">
                <div className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full bg-card font-display text-4xl font-bold text-primary shadow-lg">{member.photo ? <Image src={`/api/uploads/${member.photo}`} alt={member.name} fill sizes="112px" className="object-cover" /> : initials(member.name)}</div>
              </div>
              <div className="p-6">
                <DialogTitle className="font-display text-2xl">{member.name}</DialogTitle>
                <DialogDescription className="text-primary">{member.role}</DialogDescription>
                <p className="mt-4 text-sm text-muted-foreground">{member.bio}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-secondary p-3"><p className="text-xs text-muted-foreground">Based in</p><p className="font-medium">{member.city}</p></div>
                  <div className="rounded-2xl bg-secondary p-3"><p className="text-xs text-muted-foreground">At Urban since</p><p className="font-medium">{member.since}</p></div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">{member.focus.split(",").map((f) => f.trim()).filter(Boolean).map((f) => <span key={f} className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">{f}</span>)}</div>
                <div className="mt-5 flex gap-2">
                  {member.email && <a href={`mailto:${member.email}`} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"><Mail className="h-4 w-4" />Email</a>}
                  {member.linkedin && <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-2 rounded-full bg-secondary py-2.5 text-sm font-medium"><ExternalLink className="h-4 w-4" />LinkedIn</a>}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {office && <section className="mx-4 rounded-[2.5rem] bg-mint px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Where we are</p><h2 className="mt-3 text-4xl font-bold md:text-5xl">Our offices</h2></div>
            <p className="max-w-sm text-sm text-muted-foreground">{offices.length} {offices.length === 1 ? "office" : "offices"}, field teams in {cities} cities. Drop by for a coffee or book a visit with the local team.</p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-card" data-testid="offices-map">
              <OfficeMap office={office} />
              <div className="absolute inset-x-4 bottom-8 flex flex-wrap gap-2">
                {offices.map((o, i) => {
                  const on = i === active;
                  return (
                    <button key={i} type="button" aria-label={`${o.city} office`} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} className="relative cursor-pointer">
                      {on && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 animate-ping rounded-full bg-primary/60" />}
                      <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium shadow-md transition duration-300 ${on ? "scale-110 bg-primary text-primary-foreground" : "bg-card hover:scale-105"}`}><MapPin className="h-3 w-3" />{o.city}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {offices.map((o, i) => {
                const on = i === active;
                return (
                  <button key={i} type="button" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} className={`cursor-pointer rounded-3xl p-5 text-left transition duration-300 ${on ? "bg-card shadow-[0_18px_40px_-24px_oklch(var(--primary)_/_0.5)] ring-1 ring-primary/40" : "bg-card/60 hover:bg-card"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex items-center gap-2 font-display text-lg font-semibold"><Building2 className="h-4 w-4 text-primary" />{o.city}</p>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${o.hq ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{o.hq ? "HQ" : "Regional"}</span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{o.address}</p>
                    {on && (
                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-primary" />{o.hours}</span>
                        <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-primary" />{o.phone}</span>
                        <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5 text-primary" />{o.people} people</span>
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
      </section>}
    </>
  );
}
