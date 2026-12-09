"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, LayoutGrid, Users, Wallet, ClipboardList, Megaphone, BarChart3, Home, ShieldCheck, Lock, Server } from "lucide-react";
import gsap from "gsap";
import { DashboardMock, LeadsMock, ListingMock, NoticeMock, RentMock, TasksMock } from "@/components/home/Mocks";

const modules = [
  { id: "listings", icon: LayoutGrid, t: "Listings", d: "Create listings with photos and unit types, then publish, schedule, feature or archive.", pts: ["Scheduled publishing", "Rent or sale", "View counts per listing"], Mock: ListingMock },
  { id: "leads", icon: Users, t: "Leads", d: "Every enquiry lands in a visual pipeline with a full timeline of calls, emails and notes.", pts: ["New → Converted pipeline", "Internal notes", "Convert to tenant"], Mock: LeadsMock },
  { id: "rent", icon: Wallet, t: "Rent & bills", d: "Automatic invoices and reminders for rent, electricity and water, with full history.", pts: ["Reminders before due date", "Online payments", "Receipts"], Mock: RentMock },
  { id: "tasks", icon: ClipboardList, t: "Tasks", d: "Assign inspections, meter readings and repairs with checklists your managers tick off.", pts: ["Checklists", "Status reports", "Schedules"], Mock: TasksMock },
  { id: "notices", icon: Megaphone, t: "Notices & amenities", d: "Announce to every resident by email or SMS, and run the amenity booking calendar.", pts: ["Email & SMS", "Open / close amenities", "Advance bookings"], Mock: NoticeMock },
  { id: "analytics", icon: BarChart3, t: "Analytics", d: "Property views, enquiry sources, occupancy and collections at a glance.", pts: ["Views & conversions", "Occupancy", "Collections"], Mock: DashboardMock },
];

const roles = [
  { icon: Home, name: "Owner & admin", description: "One seat for the person who owns the portfolio and runs it day to day — revenue, listings, leads and the people you let in.", permissions: ["Revenue & reports", "Listings & leads", "Team access"], status: "Full portfolio control", metric: "12 properties", number: "01" },
  { icon: ClipboardList, name: "Manager", description: "Keep inspections, repairs and shared spaces moving on the ground.", permissions: ["Tasks", "Inspections", "Amenities"], status: "On-ground coordination", metric: "5 tasks today", number: "02" },
  { icon: Users, name: "Tenant", description: "Handle everyday resident needs from one simple self-service portal.", permissions: ["Rent & bills", "Requests", "Bookings"], status: "Resident self-service", metric: "Receipt ready", number: "03" },
];

const plans = [
  { n: "Starter", p: "Free", d: "One home or flat.", f: ["1 listing", "Lead inbox", "View stats"], hi: false },
  { n: "Growth", p: "₹499", unit: "/unit/mo", d: "Landlords with a few properties.", f: ["Unlimited listings", "Lead pipeline", "Rent collection", "Tenant portal", "Maintenance"], hi: true },
  { n: "Portfolio", p: "Custom", d: "Buildings, PGs and teams.", f: ["Everything in Growth", "Managers & staff", "Tasks & inspections", "SMS announcements"], hi: false },
];

const buttonMotion = "cursor-pointer select-none transition-[translate,box-shadow,background-color,color] duration-300 hover:-translate-y-1 hover:shadow-soft active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

function animatePress(element: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.killTweensOf(element);
  const clearAnimationStyles = () => gsap.set(element, { clearProps: "transform,translate,rotate,scale" });
  gsap.fromTo(element, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: "back.out(3)", overwrite: true, onComplete: clearAnimationStyles, onInterrupt: clearAnimationStyles });
}

export function PlatformPage() {
  const [active, setActive] = useState("listings");
  const [displayed, setDisplayed] = useState("listings");
  const previewRef = useRef<HTMLDivElement>(null);
  const m = modules.find((x) => x.id === displayed) ?? modules[0]!;

  useEffect(() => {
    const panel = previewRef.current;
    if (!panel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(panel, { autoAlpha: 1, y: 0 });
      return;
    }
    const timeline = gsap.timeline();
    timeline.fromTo(panel, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power3.out" });
    timeline.fromTo(panel.querySelectorAll("[data-module-animate]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.06, ease: "power2.out" }, "-=0.25");
    return () => { timeline.kill(); };
  }, [displayed]);

  const selectModule = (id: string) => {
    if (id === active) return;
    setActive(id);
    const panel = previewRef.current;
    if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayed(id);
      return;
    }
    gsap.killTweensOf(panel);
    if (id === displayed) {
      gsap.to(panel, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" });
      return;
    }
    gsap.to(panel, { autoAlpha: 0, y: -12, duration: 0.18, ease: "power2.in", onComplete: () => setDisplayed(id) });
  };

  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-6 pt-36 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Platform</p>
          <h1 className="mt-4 text-5xl font-bold leading-[0.95] md:text-7xl">Run every property from one place.</h1>
          <p className="mt-6 text-lg text-muted-foreground">Built for owners, managers and tenants — one dashboard that covers the whole portfolio.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" onClick={(event) => animatePress(event.currentTarget)} className={`${buttonMotion} group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90`}>
              Start free<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <a href="#pricing" onClick={(event) => animatePress(event.currentTarget)} className={`${buttonMotion} group inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3.5 text-sm font-medium hover:bg-mint`}>
              See pricing<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
        <DashboardMock />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">One connected workspace</p>
        <h2 className="mt-3 text-4xl font-bold md:text-5xl">Six modules, one login</h2>
        <div className="mt-8 flex gap-2 overflow-x-auto pb-4 pt-1" role="tablist" aria-label="Platform modules">
          {modules.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={active === x.id}
              aria-controls="module-preview"
              onClick={(event) => { animatePress(event.currentTarget); selectModule(x.id); }}
              className={`${buttonMotion} flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium ${active === x.id ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-secondary hover:bg-mint"}`}
            >
              <x.icon className="h-4 w-4" />{x.t}
            </button>
          ))}
        </div>
        <div id="module-preview" role="tabpanel" ref={previewRef} className="mt-6 grid min-h-[430px] gap-10 overflow-hidden rounded-[2.5rem] bg-mint p-6 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-center md:p-12">
          <div className="min-w-0" data-module-animate>
            <m.icon className="h-8 w-8 text-primary" />
            <h3 className="mt-6 text-3xl font-bold">{m.t}</h3>
            <p className="mt-3 text-muted-foreground">{m.d}</p>
            <ul className="mt-6 space-y-2 text-sm">{m.pts.map((p) => <li key={p} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />{p}</li>)}</ul>
          </div>
          <div className="w-full min-w-0 [&>*]:w-full" data-module-animate><m.Mock /></div>
        </div>
      </section>

      <section className="mx-4 rounded-[2.5rem] bg-cream px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Access that fits the job</p>
              <h2 className="mt-3 text-4xl font-bold md:text-5xl">A seat for every role</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">Everyone gets a focused workspace and the right permissions, while every update stays connected to the same property.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {roles.map((role) => (
              <article key={role.name} className="group relative overflow-hidden rounded-[2rem] bg-card p-6 ring-1 ring-border transition-all duration-300 hover:-translate-y-1 hover:shadow-soft hover:ring-primary/30 md:p-8">
                <span className="absolute right-6 top-5 font-display text-5xl font-bold text-secondary transition-colors duration-300 group-hover:text-mint">{role.number}</span>
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-mint text-primary transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"><role.icon className="h-5 w-5" /></div>
                <p className="mt-7 text-xs font-medium uppercase tracking-[0.16em] text-primary">{role.status}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold">{role.name}</h3>
                <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">{role.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {role.permissions.map((permission) => <span key={permission} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium">{permission}</span>)}
                </div>
                <div className="mt-7 flex items-center justify-between border-t pt-5">
                  <span className="text-xs text-muted-foreground">Workspace snapshot</span>
                  <span className="flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 rounded-full bg-primary" />{role.metric}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-24">
        <h2 className="text-4xl font-bold md:text-5xl">Free to list. Pay as you grow.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <div key={p.n} className={`flex flex-col rounded-3xl p-8 transition-all duration-300 hover:-translate-y-2 hover:shadow-soft ${p.hi ? "bg-primary text-primary-foreground shadow-soft ring-1 ring-primary" : "bg-card ring-1 ring-border hover:ring-primary/30"}`}>
              <p className="font-display text-lg font-semibold">{p.n}</p>
              <p className="mt-6 font-display text-4xl font-bold">{p.p}<span className="text-sm font-normal opacity-70">{p.unit ?? ""}</span></p>
              <p className={`mt-2 text-sm ${p.hi ? "opacity-80" : "text-muted-foreground"}`}>{p.d}</p>
              <ul className="mt-6 flex-1 space-y-2 text-sm">{p.f.map((f) => <li key={f} className="flex gap-2"><Check className="h-4 w-4 shrink-0" />{f}</li>)}</ul>
              <Link href="/contact" onClick={(event) => animatePress(event.currentTarget)} className={`${buttonMotion} group mt-8 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-center text-sm font-medium ${p.hi ? "bg-primary-foreground text-primary hover:bg-card" : "bg-secondary hover:bg-mint"}`}>
                Get started<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[[ShieldCheck, "Role-based access"], [Lock, "Encrypted documents"], [Server, "Daily backups"]].map(([I, t]) => { const Icon = I as typeof Lock; return <div key={t as string} className="flex items-center gap-3 rounded-2xl bg-secondary p-4 text-sm font-medium"><Icon className="h-5 w-5 text-primary" />{t as string}</div>; })}
        </div>
      </section>
    </>
  );
}
