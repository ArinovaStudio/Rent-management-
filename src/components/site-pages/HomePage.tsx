"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ArrowRight, Search, CheckCircle2, Sparkles, Bell, Wallet, Wrench, Quote, Building2, MapPin, Clock3, ShieldCheck, Zap, Droplets } from "lucide-react";
import { PropertyCard } from "@/components/site/PropertyCard";
import { Reveal } from "@/components/site/Reveal";
import { useLiquidGL } from "@/components/site/useLiquidGL";
import { SearchIllo, VisitIllo, KeyIllo, ListIllo, LeadsIllo, ManageIllo } from "@/components/site/Illustrations";
import { ListingMock, LeadsMock, RentMock, TasksMock } from "@/components/home/Mocks";
import { EmiCalculator, Affordability } from "@/components/home/Calculators";
import { Estimator } from "@/components/home/Estimator";
import { SectionHead } from "@/components/home/shared";
import { OwnerStats, OwnerBento, ProfitBreakdown, FeatureTabs, OwnerCompare, OwnerTypes } from "@/components/home/OwnerDetails";
import { images } from "@/data/properties";
import type { HomeData, HomeTestimonial } from "@/lib/public-properties";
import { TYPE_LABEL } from "@/lib/home-settings";

type Audience = "seekers" | "owners";

export function HomePage({ home }: { home: HomeData }) {
  const router = useRouter();
  const pathname = usePathname();
  const aud = useSearchParams().get("for") ?? "seekers";
  const [audience, setAud] = useState<Audience>(aud === "owners" ? "owners" : "seekers");
  useEffect(() => { setAud(aud === "owners" ? "owners" : "seekers"); }, [aud]);
  const ref = useRef<HTMLDivElement>(null);
  useLiquidGL(".liquid-toggle");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => { gsap.from(".swap", { opacity: 0, y: 24, duration: 0.7, ease: "power3.out", stagger: 0.06 }); }, el);
    return () => ctx.revert();
  }, [audience]);

  const setAudience = (a: Audience) => {
    setAud(a);
    router.replace(`${pathname}?for=${a}`, { scroll: false });
  };

  return (
    <div ref={ref}>
      <section className="mx-auto max-w-6xl px-6 pt-32">
        {home.settings.banner.enabled && home.settings.banner.text && (
          <div className="mb-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl bg-mint px-5 py-3 text-center text-sm font-medium">
            <span>{home.settings.banner.text}</span>
            {home.settings.banner.linkLabel && home.settings.banner.linkHref && <Link href={home.settings.banner.linkHref} className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline">{home.settings.banner.linkLabel}<ArrowRight className="h-3.5 w-3.5" /></Link>}
          </div>
        )}
        <div className="relative z-20 flex justify-center">
          <div role="tablist" aria-label="I am" className="relative inline-flex rounded-full border border-card p-1.5 shadow-soft">
            <div aria-hidden className="liquid-toggle liquidGL pointer-events-none absolute inset-0 rounded-full" />
            {([["seekers", "Looking for a home"], ["owners", "I own a property"]] as const).map(([v, l]) => (
              <button type="button" key={v} data-liquid-ignore role="tab" aria-selected={audience === v} onClick={() => setAudience(v)}
                className={`relative z-10 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300 ${audience === v ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:text-foreground"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        {audience === "seekers" ? <SeekerHero home={home} /> : <OwnerHero stats={home.stats} />}
      </section>
      {audience === "seekers" ? <SeekerPage home={home} /> : <OwnerPage home={home} onSwitch={() => setAudience("seekers")} />}
    </div>
  );
}

/* ---------------- Seekers ---------------- */

const upload = (p: string, fallback: string) => (p ? `/api/uploads/${p}` : fallback);

function SeekerHero({ home }: { home: HomeData }) {
  const router = useRouter();
  const { cities, settings } = home;
  const hero = settings.hero;
  const [q, setQ] = useState("");
  return (
    <div className="mt-14 grid gap-10 md:grid-cols-12 md:items-center">
      <div className="md:col-span-6">
        {hero.eyebrow && <p className="swap text-xs font-medium uppercase tracking-[0.2em] text-primary">{hero.eyebrow}</p>}
        <h1 className="swap mt-5 text-5xl font-bold leading-[0.95] md:text-7xl">{hero.headline}</h1>
        {hero.subtext && <p className="swap mt-6 max-w-md text-lg text-muted-foreground">{hero.subtext}</p>}
        <form onSubmit={(e) => { e.preventDefault(); router.push(`/properties?${new URLSearchParams({ q }).toString()}`); }} className="swap mt-8 rounded-3xl bg-card p-2 shadow-soft ring-1 ring-border">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <label className="flex items-center gap-3 px-3">
              <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, locality or property" aria-label="Search properties" className="w-full bg-transparent py-3 outline-none" />
            </label>
            <button className="rounded-2xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">Search</button>
          </div>
        </form>
        {cities.length > 0 && <div className="swap mt-5 flex flex-wrap gap-2 text-xs">
          {cities.map((c) => <Link key={c} href={{ pathname: "/properties", query: { q: c } }} className="rounded-full bg-secondary px-3 py-1.5 font-medium hover:bg-accent">{c}</Link>)}
        </div>}
      </div>
      <div className="relative md:col-span-6">
        <div className="swap grid grid-cols-5 gap-3">
          <div className="group col-span-3 overflow-hidden rounded-[2rem]">
            <img src={upload(hero.images[0], images.p1)} alt="Bright living room" fetchPriority="high" className="h-[440px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
          </div>
          <div className="col-span-2 grid gap-3">
            <div className="group overflow-hidden rounded-[2rem]">
              <img src={upload(hero.images[1], images.hero)} alt="Residential tower" className="h-[214px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
            </div>
            <div className="group overflow-hidden rounded-[2rem]">
              <img src={upload(hero.images[2], images.p3)} alt="Modern home exterior" className="h-[214px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
            </div>
          </div>
        </div>
        <FloatChip className="-left-4 bottom-10"><CheckCircle2 className="h-4 w-4 text-primary" />Verified by owner</FloatChip>
        <FloatChip className="-top-4 right-6"><Sparkles className="h-4 w-4 text-primary" />0% brokerage</FloatChip>
      </div>
    </div>
  );
}

const TILE_IMG = { Apartment: images.p1, PG: images.p2, Building: images.hero } as const;
const TILE_COLS: Record<number, string> = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

function SeekerPage({ home }: { home: HomeData }) {
  const { popular, types, settings, testimonials } = home;
  const on = settings.sections;
  return (
    <>
      {on.types && types.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pt-24">
          <Reveal className={`grid grid-cols-2 gap-4 ${TILE_COLS[types.length] ?? "md:grid-cols-3"}`}>
            {types.map(({ type, count }) => (
              <Link key={type} href={{ pathname: "/properties", query: { type } }} className="group relative h-48 overflow-hidden rounded-3xl md:h-64">
                <img src={upload(settings.types[type].image, TILE_IMG[type])} alt={TYPE_LABEL[type]} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                <div className="absolute bottom-4 left-4 text-ink-foreground"><p className="font-display text-lg font-semibold">{TYPE_LABEL[type]}</p><p className="text-xs opacity-80">{count} {count === 1 ? "listing" : "listings"}</p></div>
              </Link>
            ))}
          </Reveal>
        </section>
      )}

      {on.popular && popular.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-24">
          <SectionHead eyebrow="Listings" title={settings.popular.title} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{popular.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
          <Link href="/properties" className="mx-auto mt-10 flex w-fit items-center gap-2 rounded-full bg-secondary px-6 py-3 text-sm font-medium">View all properties <ArrowRight className="h-4 w-4" /></Link>
        </section>
      )}

      {on.howItWorks && <IlloSteps eyebrow="How it works" title="Three steps to your keys" steps={[[SearchIllo, "Search", "Filter verified homes by city, budget and type."], [VisitIllo, "Visit", "Pick a slot — the manager confirms it."], [KeyIllo, "Move in", "Sign online and get your tenant portal."]]} />}

      {on.budget && <section className="mx-4 rounded-[2.5rem] bg-mint px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionHead eyebrow="Plan ahead" title="Know your budget" />
          <div className="mt-10 grid gap-4 md:grid-cols-2"><EmiCalculator /><Affordability /></div>
        </div>
      </section>}

      {on.tenantPortal && <TenantPortalSection />}

      {on.testimonials && <Voices items={testimonials.seekers} />}

      <Cta title={settings.cta.title} primary={{ label: "Browse homes", href: "/properties" }} secondary={{ label: "List your property", href: "/?for=owners" }} />
    </>
  );
}

type TenantView = "rent" | "repairs" | "notices";

const tenantFeatures = [
  { id: "rent" as const, icon: Wallet, title: "Pay rent & bills online", text: "See due dates, pay securely and download receipts." },
  { id: "repairs" as const, icon: Wrench, title: "Raise and track repairs", text: "Add photos and follow every update until it is fixed." },
  { id: "notices" as const, icon: Bell, title: "Get building notices", text: "Never miss maintenance, amenities or community updates." },
];

function TenantPortalSection() {
  const [active, setActive] = useState<TenantView>("rent");
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-2">
      <div>
        <SectionHead eyebrow="After you move in" title="Your home, in your pocket" text="One resident app for the everyday things. Hover or tap a feature to see it in action." />
        <div role="tablist" aria-label="Resident app features" aria-orientation="vertical" className="mt-8 space-y-3">
          {tenantFeatures.map((feature) => {
            const Icon = feature.icon;
            const selected = active === feature.id;
            return (
              <button
                key={feature.id}
                id={`tenant-tab-${feature.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`tenant-panel-${feature.id}`}
                onMouseEnter={() => setActive(feature.id)}
                onFocus={() => setActive(feature.id)}
                onClick={() => setActive(feature.id)}
                className={`flex w-full items-center gap-4 rounded-3xl p-4 text-left transition-all duration-300 ${selected ? "bg-card shadow-soft ring-1 ring-border" : "bg-secondary/70 hover:-translate-y-0.5 hover:bg-card"}`}
              >
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors ${selected ? "bg-primary text-primary-foreground" : "bg-mint text-primary"}`}><Icon className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block font-display font-semibold">{feature.title}</span><span className="mt-1 block text-sm text-muted-foreground">{feature.text}</span></span>
                <ArrowRight className={`h-4 w-4 shrink-0 text-primary transition-transform ${selected ? "translate-x-0" : "-translate-x-1 opacity-0"}`} />
              </button>
            );
          })}
        </div>
      </div>
      <PhoneMock view={active} />
    </section>
  );
}

function PhoneMock({ view }: { view: TenantView }) {
  const [renderedView, setRenderedView] = useState<TenantView>(view);
  const panelRef = useRef<HTMLDivElement>(null);
  const direction = useRef(1);

  useEffect(() => {
    if (view === renderedView) return;
    const panel = panelRef.current;
    const currentIndex = tenantFeatures.findIndex((feature) => feature.id === renderedView);
    const nextIndex = tenantFeatures.findIndex((feature) => feature.id === view);
    direction.current = nextIndex >= currentIndex ? 1 : -1;
    if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRenderedView(view);
      return;
    }
    const tween = gsap.to(panel, {
      autoAlpha: 0,
      y: -20 * direction.current,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => setRenderedView(view),
    });
    return () => { tween.kill(); };
  }, [view, renderedView]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(panel, { clearProps: "opacity,visibility,transform" });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(panel,
        { autoAlpha: 0, y: 28 * direction.current },
        { autoAlpha: 1, y: 0, duration: 0.42, ease: "power3.out" },
      );
      gsap.fromTo(panel.children,
        { y: 12 * direction.current },
        { y: 0, duration: 0.32, delay: 0.04, stagger: 0.045, ease: "power2.out" },
      );
    }, panel);
    return () => ctx.revert();
  }, [renderedView]);

  return (
    <div className="relative mx-auto">
      <div className={`absolute -inset-8 rounded-[3rem] transition-colors duration-500 ${renderedView === "rent" ? "bg-blush" : renderedView === "repairs" ? "bg-mint" : "bg-cream"}`} />
      <div className="relative w-72 rounded-[2.5rem] bg-ink p-3 shadow-soft sm:w-80">
        <div className="rounded-[2rem] bg-background p-5">
          <div className="mb-4 flex items-center justify-between"><p className="font-display text-sm font-semibold">Urban resident</p><span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-primary" />Flat 1204</span></div>
          <div ref={panelRef} key={renderedView} id={`tenant-panel-${renderedView}`} role="tabpanel" aria-labelledby={`tenant-tab-${renderedView}`} className="h-[360px] overflow-hidden">
            {renderedView === "rent" && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">Good evening, Ananya</p>
                <div className="rounded-2xl bg-primary p-4 text-primary-foreground"><p className="text-xs opacity-80">Rent due in 5 days</p><div className="mt-1 flex items-end justify-between"><p className="font-display text-2xl font-bold">₹42,000</p><span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[10px]">Pay now</span></div></div>
                <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3 text-sm"><Zap className="h-4 w-4 text-primary" /><span className="flex-1">Electricity bill</span><span className="text-xs font-medium">₹1,840</span></div>
                <div className="rounded-2xl bg-mint p-4"><p className="flex items-center gap-2 text-xs font-medium text-primary"><CheckCircle2 className="h-4 w-4" />November rent paid</p><p className="mt-2 text-[11px] text-muted-foreground">Receipt #UR-1048 · Download</p></div>
              </div>
            )}
            {renderedView === "repairs" && (
              <div className="space-y-3">
                <div className="flex items-start justify-between"><div><p className="text-xs text-muted-foreground">Request #2481</p><p className="mt-1 font-display text-lg font-semibold">Leaking kitchen tap</p></div><span className="rounded-full bg-blush px-2.5 py-1 text-[10px] font-medium">In progress</span></div>
                <div className="rounded-2xl bg-secondary p-4">
                  {[[CheckCircle2, "Request received", "Today, 9:12 AM"], [Clock3, "Plumber assigned", "Arrives by 4 PM"], [Wrench, "Repair & review", "Pending"]].map(([Icon, title, detail], index) => {
                    const StepIcon = Icon as typeof Wrench;
                    return <div key={title as string} className="relative flex gap-3 pb-4 last:pb-0">{index < 2 && <span className="absolute left-[11px] top-6 h-full w-px bg-border" />}<StepIcon className={`relative h-[22px] w-[22px] rounded-full bg-secondary ${index < 2 ? "text-primary" : "text-muted-foreground"}`} /><div><p className="text-xs font-medium">{title as string}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{detail as string}</p></div></div>;
                  })}
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-mint p-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-card text-xs font-bold text-primary">RK</span><div className="flex-1"><p className="text-xs font-medium">Ravi K. · Plumber</p><p className="text-[11px] text-muted-foreground">Verified service partner</p></div></div>
                <p className="rounded-full bg-primary py-2.5 text-center text-xs font-medium text-primary-foreground">Add an update</p>
              </div>
            )}
            {renderedView === "notices" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between"><p className="font-display text-lg font-semibold">Building notices</p><span className="rounded-full bg-blush px-2 py-1 text-[10px] font-medium">2 new</span></div>
                <div className="rounded-2xl bg-mint p-4"><div className="flex items-center gap-2 text-xs font-semibold text-primary"><Droplets className="h-4 w-4" />Water maintenance</div><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Saturday, 10 AM–2 PM. Please store water in advance.</p><p className="mt-3 text-[10px] font-medium">Block A · All residents</p></div>
                <div className="flex gap-3 rounded-2xl bg-secondary p-3"><Bell className="h-4 w-4 shrink-0 text-primary" /><div><p className="text-xs font-medium">Gym closed on Sunday</p><p className="mt-1 text-[11px] text-muted-foreground">Annual equipment service</p></div></div>
                <div className="flex gap-3 rounded-2xl bg-secondary p-3"><Sparkles className="h-4 w-4 shrink-0 text-primary" /><div><p className="text-xs font-medium">Community brunch</p><p className="mt-1 text-[11px] text-muted-foreground">Sunday 11 AM · Rooftop deck</p></div></div>
                <p className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5 text-primary" />Only from your verified property team</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Owners ---------------- */

function OwnerHero({ stats }: { stats: HomeData["stats"] }) {
  return (
    <div className="mt-14">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="swap text-5xl font-bold leading-[0.95] md:text-7xl">Your property, <span className="text-primary">rented faster</span> and run on autopilot.</h1>
        <p className="swap mx-auto mt-6 max-w-xl text-lg text-muted-foreground">List your flat, PG or building in minutes. Verified tenants find you, rent arrives on time, and repairs get tracked — all from one app.</p>
        <div className="swap mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-medium text-primary-foreground shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">List your property — free <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>
          <Link href="/platform" className="group inline-flex items-center gap-2 rounded-full bg-secondary px-7 py-4 text-sm font-medium ring-1 ring-transparent transition-all duration-300 hover:-translate-y-1 hover:bg-card hover:shadow-soft hover:ring-border">See how it works <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>
        </div>
      </div>

      <div className="swap relative mt-14 grid gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
        <HeroStep n="1" title="You list" className="bg-card shadow-soft">
          <img src={images.p1} alt="Your listed flat" className="h-32 w-full rounded-2xl object-cover" />
          <p className="mt-3 text-sm font-semibold">2 BHK · Koregaon Park</p>
          <p className="text-xs text-muted-foreground">₹36,000/mo · Live in 4 min</p>
        </HeroStep>
        <FlowArrow />
        <HeroStep n="2" title="Tenants find you" className="bg-blush">
          <div className="space-y-2">
            {[["Ananya R.", "Verified · Visit Sat 11 AM"], ["Karan S.", "Verified · Moving 1 Jan"], ["Meera J.", "Asked about parking"]].map(([n, d]) => (
              <div key={n} className="flex items-center gap-3 rounded-2xl bg-card p-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-primary">{n?.slice(0, 1)}</span>
                <div className="min-w-0"><p className="truncate text-sm font-medium">{n}</p><p className="truncate text-xs text-muted-foreground">{d}</p></div>
              </div>
            ))}
          </div>
        </HeroStep>
        <FlowArrow />
        <HeroStep n="3" title="You get paid" className="bg-ink text-ink-foreground">
          <p className="text-xs opacity-70">Rent received</p>
          <p className="font-display text-4xl font-bold">₹36,000</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs opacity-80"><CheckCircle2 className="h-3.5 w-3.5" />Paid on 1 Dec · auto receipt sent</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            {[["0%", "brokerage"], [String(stats.properties), "properties"], [String(stats.cities), stats.cities === 1 ? "city" : "cities"]].map(([v, l]) => <div key={l} className="rounded-xl bg-ink-foreground/10 py-2"><b className="block text-base">{v}</b>{l}</div>)}
          </div>
        </HeroStep>
      </div>

      <div className="swap mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1"><Building2 className="h-4 w-4 text-primary" /><b className="text-foreground">{stats.properties}</b> {stats.properties === 1 ? "property" : "properties"} listed</span>
        <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-primary" /><b className="text-foreground">{stats.cities}</b> {stats.cities === 1 ? "city" : "cities"}</span>
        <span className="flex items-center gap-1"><Wallet className="h-4 w-4 text-primary" /><b className="text-foreground">{stats.owners}</b> {stats.owners === 1 ? "owner" : "owners"} on the platform</span>
      </div>
    </div>
  );
}

function HeroStep({ n, title, className, children }: { n: string; title: string; className: string; children: ReactNode }) {
  return (
    <div className={`rounded-[2rem] p-5 ${className}`}>
      <p className="mb-4 flex items-center gap-2 text-sm font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs text-primary-foreground">{n}</span>{title}</p>
      {children}
    </div>
  );
}

function FlowArrow() {
  return (
    <svg viewBox="0 0 48 24" className="mx-auto h-6 w-12 rotate-90 text-primary md:rotate-0" aria-hidden>
      <path d="M2 12h40m-8-8 8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
    </svg>
  );
}

const features = [
  { eyebrow: "Listings", t: "Publish in minutes", d: "Photos, units and price — go live now or schedule a launch.", Mock: ListingMock, bg: "bg-mint" },
  { eyebrow: "Leads", t: "Every enquiry, one pipeline", d: "Drag leads from new to converted. Nothing slips through.", Mock: LeadsMock, bg: "bg-blush" },
  { eyebrow: "Rent", t: "Rent that collects itself", d: "Automatic invoices and reminders for rent and bills.", Mock: RentMock, bg: "bg-cream" },
  { eyebrow: "Operations", t: "Your team, on track", d: "Inspections, readings and repairs with checklists.", Mock: TasksMock, bg: "bg-mint" },
];

function OwnerPage({ home, onSwitch }: { home: HomeData; onSwitch: () => void }) {
  return (
    <>
      <IlloSteps eyebrow="How it works" title="From empty to full house" steps={[[ListIllo, "List", "Add your property for rent or sale."], [LeadsIllo, "Fill", "Enquiries flow into your lead pipeline."], [ManageIllo, "Manage", "Rent, repairs and residents in one place."]]} />
      <OwnerStats stats={home.stats} />
      <OwnerBento />
      <ProfitBreakdown />
      <FeatureTabs />

      <section className="mx-auto max-w-6xl space-y-6 px-6 pb-24">
        {features.map((f, i) => (
          <Reveal key={f.t} className={`grid items-center gap-10 rounded-[2.5rem] p-6 md:grid-cols-2 md:p-12 ${f.bg}`}>
            <div className={i % 2 ? "md:order-2" : ""}>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{f.eyebrow}</p>
              <h3 className="mt-4 text-3xl font-bold md:text-4xl">{f.t}</h3>
              <p className="mt-3 max-w-sm text-muted-foreground">{f.d}</p>
              <Link href="/platform" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary">Learn more <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <f.Mock />
          </Reveal>
        ))}
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 md:grid-cols-2">
        <div>
          <SectionHead eyebrow="Estimate" title="What could your property earn?" />
          <img src={images.p4} alt="Rooftop amenity deck" loading="lazy" className="mt-8 h-56 w-full rounded-3xl object-cover" />
        </div>
        <Estimator />
      </section>

      <OwnerCompare />
      <OwnerTypes />

      {home.settings.sections.testimonials && <Voices items={home.testimonials.owners} />}

      <section className="mx-4 mt-24 rounded-[2.5rem] bg-mint px-6 py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <h2 className="max-w-2xl text-4xl font-bold md:text-6xl">List free. Manage everything.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/platform" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">See plans</Link>
            <button type="button" onClick={onSwitch} className="rounded-full bg-card px-6 py-3 text-sm font-medium">See what renters see</button>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------------- shared ---------------- */

type Illo = (p: { className?: string }) => ReactNode;

function IlloSteps({ eyebrow, title, steps }: { eyebrow: string; title: string; steps: [Illo, string, string][] }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <SectionHead eyebrow={eyebrow} title={title} />
      <Reveal className="mt-10 grid gap-4 md:grid-cols-3">
        {steps.map(([I, t, d], i) => (
          <div key={t} className="rounded-3xl bg-card p-6 ring-1 ring-border">
            <I className="w-full" />
            <p className="mt-6 flex items-center gap-3 font-display text-xl font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs text-primary-foreground">{i + 1}</span>{t}</p>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

function Voices({ items }: { items: HomeTestimonial[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-6">
      <div className="grid gap-4 md:grid-cols-3">
        {items.map(({ id, quote: q, name: n, role: r }, i) => (
          <figure key={id} className={`swap rounded-3xl p-8 ${["bg-mint", "bg-cream", "bg-blush"][i]}`}>
            <Quote className="h-6 w-6 text-primary" />
            <blockquote className="mt-6 font-display text-xl leading-snug">{q}</blockquote>
            <figcaption className="mt-6 text-sm"><b>{n}</b>{r && <> · <span className="text-muted-foreground">{r}</span></>}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Cta({ title, primary, secondary }: { title: string; primary: { label: string; href: string }; secondary: { label: string; href: string } }) {
  return (
    <section className="mx-4 mt-24 rounded-[2.5rem] bg-mint px-6 py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <h2 className="max-w-2xl text-4xl font-bold md:text-6xl">{title}</h2>
        <div className="flex flex-wrap gap-3">
          <Link href={primary.href} className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">{primary.label}</Link>
          <Link href={secondary.href} className="rounded-full bg-card px-6 py-3 text-sm font-medium">{secondary.label}</Link>
        </div>
      </div>
    </section>
  );
}

function FloatChip({ children, className }: { children: ReactNode; className: string }) {
  return <div className={`swap absolute flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-sm font-medium shadow-soft ${className}`}>{children}</div>;
}

