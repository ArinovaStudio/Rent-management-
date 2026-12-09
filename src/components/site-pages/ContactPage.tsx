"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Mail, Phone, MapPin, CheckCircle2, Home, Building2, Handshake, Newspaper, Clock, MessageCircle, ArrowRight } from "lucide-react";
import { MapIllo } from "@/components/site/Illustrations";

const topics = [
  { id: "rent", icon: Home, t: "Rent or buy", d: "Viewings, applications and moving in.", email: "homes@urbanrealestate.in", sla: "Replies in ~2 hrs" },
  { id: "owner", icon: Building2, t: "List a property", d: "Plans, onboarding and the owner platform.", email: "owners@urbanrealestate.in", sla: "Replies in ~4 hrs" },
  { id: "partner", icon: Handshake, t: "Partnerships", d: "Builders, banks and service partners.", email: "partners@urbanrealestate.in", sla: "Replies in 1 day" },
  { id: "press", icon: Newspaper, t: "Press", d: "Media enquiries and brand assets.", email: "press@urbanrealestate.in", sla: "Replies in 1 day" },
];

const offices = [
  { id: "blr", c: "Bengaluru", a: "12 Residency Road, 560025", ph: "+91 80 4000 1234", x: 30, y: 40 },
  { id: "pune", c: "Pune", a: "Lane 6, Koregaon Park, 411001", ph: "+91 20 4000 1234", x: 60, y: 30 },
  { id: "mum", c: "Mumbai", a: "Hiranandani, Powai, 400076", ph: "+91 22 4000 1234", x: 20, y: 72 },
  { id: "hyd", c: "Hyderabad", a: "Financial District, 500032", ph: "+91 40 4000 1234", x: 75, y: 60 },
];

const field = "w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring";

export function ContactPage() {
  const [topic, setTopic] = useState("rent");
  const [office, setOffice] = useState("blr");
  const [sent, setSent] = useState(false);
  const t = topics.find((x) => x.id === topic) ?? topics[0]!;
  const o = offices.find((x) => x.id === office) ?? offices[0]!;
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-36">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Contact</p>
        <div className="mt-4 grid gap-6 md:grid-cols-12">
          <h1 className="text-5xl font-bold leading-[0.95] md:col-span-8 md:text-7xl">How can we help?</h1>
          <p className="self-end text-muted-foreground md:col-span-4">Choose a topic and we'll route you to the right team. Most messages get a reply the same day.</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((x) => (
            <button key={x.id} type="button" onClick={() => setTopic(x.id)} className={`rounded-3xl p-6 text-left transition-colors ${topic === x.id ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border hover:bg-secondary"}`}>
              <x.icon className="h-6 w-6" />
              <p className="mt-8 font-display text-lg font-semibold">{x.t}</p>
              <p className={`mt-1 text-sm ${topic === x.id ? "opacity-80" : "text-muted-foreground"}`}>{x.d}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-10 grid max-w-6xl gap-6 px-6 lg:grid-cols-12">
        <div className="rounded-[2rem] bg-cream p-8 lg:col-span-8">
          {sent ? (
            <div className="py-16 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
              <h2 className="mt-4 text-3xl font-bold">Thanks — we'll be in touch.</h2>
              <p className="mt-2 text-muted-foreground">{t.sla}. A copy is on its way to your inbox.</p>
              <button type="button" onClick={() => setSent(false)} className="mt-6 rounded-full bg-card px-5 py-2.5 text-sm font-medium">Send another</button>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); toast.success("Message sent", { description: "Our person will contact you soon." }); }} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{t.t}</p><h2 className="mt-2 text-3xl font-bold">Send us a message</h2></div>
              <label className="space-y-2 text-sm font-medium">Full name<input required className={field} /></label>
              <label className="space-y-2 text-sm font-medium">Phone<input type="tel" className={field} /></label>
              <label className="space-y-2 text-sm font-medium sm:col-span-2">Email<input required type="email" className={field} /></label>
              {topic === "owner" && (
                <>
                  <label className="space-y-2 text-sm font-medium">Property type<select className={field}><option>Apartment</option><option>PG / co-living</option><option>Building</option><option>Villa</option></select></label>
                  <label className="space-y-2 text-sm font-medium">Number of units<input type="number" min={1} className={field} /></label>
                </>
              )}
              {topic === "rent" && (
                <>
                  <label className="space-y-2 text-sm font-medium">City<select className={field}>{offices.map((x) => <option key={x.id}>{x.c}</option>)}<option>Goa</option></select></label>
                  <label className="space-y-2 text-sm font-medium">Budget<select className={field}><option>Under ₹20k</option><option>₹20k – ₹50k</option><option>₹50k+</option><option>Buying</option></select></label>
                </>
              )}
              <label className="space-y-2 text-sm font-medium sm:col-span-2">Message<textarea required rows={5} className={field} /></label>
              <button className="rounded-full bg-primary px-6 py-4 text-sm font-medium text-primary-foreground transition duration-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:col-span-2">Send message</button>
            </form>
          )}
        </div>
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl bg-card p-6 ring-1 ring-border">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Direct line</p>
            <a href={`mailto:${t.email}`} className="mt-3 flex items-center gap-3 font-medium"><Mail className="h-4 w-4 text-primary" />{t.email}</a>
            <a href="tel:+918040001234" className="mt-3 flex items-center gap-3 font-medium"><Phone className="h-4 w-4 text-primary" />+91 80 4000 1234</a>
            <p className="mt-3 flex items-center gap-3 text-sm text-muted-foreground"><Clock className="h-4 w-4 text-primary" />{t.sla}</p>
          </div>
          <div className="rounded-3xl bg-mint p-6">
            <p className="font-semibold">Support hours</p>
            {[["Mon – Fri", "9 AM – 8 PM"], ["Saturday", "10 AM – 6 PM"], ["Sunday", "Emergencies only"]].map(([d, h]) => <div key={d} className="mt-3 flex justify-between text-sm"><span className="text-muted-foreground">{d}</span><span className="font-medium">{h}</span></div>)}
          </div>
          <div className="rounded-3xl bg-blush p-6">
            <MessageCircle className="h-5 w-5 text-primary" />
            <p className="mt-4 font-semibold">Already a tenant?</p>
            <p className="mt-1 text-sm text-muted-foreground">Raise repairs and billing questions from your tenant portal for the fastest reply.</p>
          </div>
        </aside>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="text-4xl font-bold md:text-5xl">Visit an office</h2>
        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-5">
            {offices.map((x) => (
              <button key={x.id} type="button" onClick={() => setOffice(x.id)} className={`flex w-full flex-1 cursor-pointer items-center gap-4 rounded-3xl p-5 text-left transition-colors ${office === x.id ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border"}`}>
                <MapPin className="h-5 w-5 shrink-0" />
                <div className="min-w-0 flex-1"><p className="font-display text-lg font-semibold">{x.c}</p><p className={`truncate text-sm ${office === x.id ? "opacity-80" : "text-muted-foreground"}`}>{x.a}</p></div>
                <span className="hidden text-sm sm:block">{x.ph}</span>
              </button>
            ))}
          </div>
          <div className="relative h-80 overflow-hidden rounded-[2rem] bg-card ring-1 ring-border lg:col-span-7 lg:h-full lg:min-h-[420px]">
            <MapIllo className="absolute inset-0 h-full w-full" active={office} pins={offices.map((x) => ({ id: x.id, x: x.x, y: x.y, label: x.c }))} />
            <div className="absolute bottom-4 right-4 rounded-2xl bg-card p-4 shadow-soft"><p className="font-semibold">{o.c}</p><p className="text-xs text-muted-foreground">{o.a}</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24 pt-8">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Not ready?</p>
          <h2 className="mt-4 text-4xl font-bold md:text-6xl">Prefer to look around first?</h2>
          <p className="mt-4 text-muted-foreground">Browse verified homes or explore the owner platform — no sign-up needed.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/properties" className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_oklch(var(--primary)_/_0.55)] active:scale-95">Browse homes <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/platform" className="rounded-full bg-card px-6 py-3 text-sm font-medium ring-1 ring-border transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_oklch(var(--primary)_/_0.55)] active:scale-95">Owner platform</Link>
          </div>
        </div>
      </section>
    </>
  );
}
