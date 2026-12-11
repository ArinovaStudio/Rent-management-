"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Mail, Phone, MapPin, CheckCircle2, Home, Building2, Handshake, Newspaper, Clock, MessageCircle, ArrowRight } from "lucide-react";
import { OfficeMap } from "@/components/site/OfficeMap";
import type { Office } from "@/lib/about-settings";
import { hourRows } from "@/lib/support-hours";
import type { ContactSettings, TopicId } from "@/lib/contact-settings";

const topics: { id: TopicId; icon: typeof Home; t: string; d: string }[] = [
  { id: "rent", icon: Home, t: "Rent", d: "Viewings, applications and moving in." },
  { id: "owner", icon: Building2, t: "List a property", d: "Plans, onboarding and the owner platform." },
  { id: "partner", icon: Handshake, t: "Partnerships", d: "Builders, banks and service partners." },
  { id: "press", icon: Newspaper, t: "Press", d: "Media enquiries and brand assets." },
];

const budgets = ["Under ₹5,000", "₹5,000 – ₹10,000", "₹10,000 – ₹20,000", "₹20,000 – ₹35,000", "₹35,000 – ₹60,000", "Above ₹60,000"];

const field = "w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring";

export function ContactPage({ contact, offices }: { contact: ContactSettings; offices: Office[] }) {
  const [topic, setTopic] = useState<TopicId>("rent");
  const [active, setActive] = useState(() => Math.max(0, offices.findIndex((o) => o.hq)));
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, topic }) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return void toast.error((await res?.json().catch(() => null))?.error ?? "Couldn't send your message. Try again.");
    setSent(true);
    toast.success("Message sent!", { description: "Our contact team will reply to your email. Check your inbox or spam folder in a while." });
  }
  const t = topics.find((x) => x.id === topic) ?? topics[0]!;
  const line = contact.lines[topic];
  const hours = hourRows(contact.hours);
  const office = offices[active];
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
              <p className="mt-2 text-muted-foreground">Our contact team will reply to your email. Check your inbox or spam folder in a while.</p>
              <button type="button" onClick={() => setSent(false)} className="mt-6 rounded-full bg-card px-5 py-2.5 text-sm font-medium">Send another</button>
            </div>
          ) : (
            <form onSubmit={send} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{t.t}</p><h2 className="mt-2 text-3xl font-bold">Send us a message</h2></div>
              <label className="space-y-2 text-sm font-medium">Full name<input name="name" required className={field} /></label>
              <label className="space-y-2 text-sm font-medium">Phone<input name="phone" type="tel" className={field} /></label>
              <label className="space-y-2 text-sm font-medium sm:col-span-2">Email<input name="email" required type="email" className={field} /></label>
              {topic === "owner" && (
                <>
                  <label className="space-y-2 text-sm font-medium">Property type<select name="Property type" className={field}><option>Apartment</option><option>PG / co-living</option><option>Building</option><option>Villa</option></select></label>
                  <label className="space-y-2 text-sm font-medium">Number of units<input name="Number of units" type="number" min={1} className={field} /></label>
                </>
              )}
              {topic === "rent" && (
                <>
                  <label className="space-y-2 text-sm font-medium">City<input name="City" className={field} placeholder="e.g. Ratlam" maxLength={60} /></label>
                  <label className="space-y-2 text-sm font-medium">Monthly rent budget<select name="Monthly rent budget" className={field}>{budgets.map((b) => <option key={b}>{b}</option>)}</select></label>
                </>
              )}
              <label className="space-y-2 text-sm font-medium sm:col-span-2">Message<textarea name="message" required maxLength={2000} rows={5} className={field} /></label>
              <button disabled={busy} className="disabled:opacity-60 rounded-full bg-primary px-6 py-4 text-sm font-medium text-primary-foreground transition duration-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:col-span-2">{busy ? "Sending…" : "Send message"}</button>
            </form>
          )}
        </div>
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl bg-card p-6 ring-1 ring-border">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Direct line</p>
            {line.email && <a href={`mailto:${line.email}`} className="mt-3 flex items-center gap-3 break-all font-medium"><Mail className="h-4 w-4 shrink-0 text-primary" />{line.email}</a>}
            {contact.phone && <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} className="mt-3 flex items-center gap-3 font-medium"><Phone className="h-4 w-4 text-primary" />{contact.phone}</a>}
            {line.reply && <p className="mt-3 flex items-center gap-3 text-sm text-muted-foreground"><Clock className="h-4 w-4 text-primary" />{line.reply}</p>}
          </div>
          {hours.length > 0 && (
            <div className="rounded-3xl bg-mint p-6">
              <p className="font-semibold">Support hours</p>
              {hours.map((h, i) => <div key={i} className="mt-3 flex justify-between gap-3 text-sm"><span className="text-muted-foreground">{h.day}</span><span className="font-medium">{h.time}</span></div>)}
            </div>
          )}
          <div className="rounded-3xl bg-blush p-6">
            <MessageCircle className="h-5 w-5 text-primary" />
            <p className="mt-4 font-semibold">Already a tenant?</p>
            <p className="mt-1 text-sm text-muted-foreground">Raise repairs and billing questions from your tenant portal for the fastest reply.</p>
          </div>
        </aside>
      </section>

      {office && (
        <section className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="text-4xl font-bold md:text-5xl">Visit an office</h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-5">
              {offices.map((x, i) => (
                <button key={i} type="button" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} className={`flex w-full flex-1 cursor-pointer items-center gap-4 rounded-3xl p-5 text-left transition-colors ${active === i ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border"}`}>
                  <MapPin className="h-5 w-5 shrink-0" />
                  <div className="min-w-0 flex-1"><p className="font-display text-lg font-semibold">{x.city}</p><p className={`truncate text-sm ${active === i ? "opacity-80" : "text-muted-foreground"}`}>{x.address}</p></div>
                  <span className="text-sm">{x.phone}</span>
                </button>
              ))}
            </div>
            <div className="relative h-80 overflow-hidden rounded-[2rem] bg-card ring-1 ring-border lg:col-span-7 lg:h-full lg:min-h-[420px]">
              <OfficeMap office={office} />
              <div className="absolute inset-x-4 bottom-8 flex flex-wrap gap-2">
                {offices.map((x, i) => (
                  <button key={i} type="button" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} className="relative cursor-pointer">
                    {active === i && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 animate-ping rounded-full bg-primary/60" />}
                    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium shadow-md transition duration-300 ${active === i ? "scale-110 bg-primary text-primary-foreground" : "bg-card hover:scale-105"}`}><MapPin className="h-3 w-3" />{x.city}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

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
