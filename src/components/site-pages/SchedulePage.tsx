"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Building2, CalendarDays, Check, CheckCircle2, ChevronDown, Loader2, Mail, MapPin, Phone, UserRound, Video, type LucideIcon } from "lucide-react";
import type { PropertyDetail } from "@/lib/public-properties";
import { apiError, NETWORK_ERROR } from "@/lib/api-error";
import { PropertyAside } from "./InquirePage";

const box = "w-full rounded-2xl border bg-background py-3 pl-11 pr-4 text-sm font-normal outline-none transition-shadow placeholder:text-muted-foreground/70 focus:ring-2 focus:ring-ring";
const icon = "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground";

function Field({ label, Icon, children }: { label: string; Icon: LucideIcon; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      {label}
      <span className="relative block"><Icon className={icon} />{children}</span>
    </label>
  );
}

function TypePill({ value, Icon, defaultChecked }: { value: string; Icon: LucideIcon; defaultChecked?: boolean }) {
  return (
    <label className="relative cursor-pointer">
      <input type="radio" name="viewingType" value={value} defaultChecked={defaultChecked} className="peer sr-only" />
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground peer-checked:hidden" />
      <Check className="pointer-events-none absolute left-3.5 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-primary peer-checked:block" />
      <span className="block rounded-full border bg-background py-2.5 pl-10 pr-4 text-sm font-medium transition-colors hover:bg-mint/50 peer-checked:border-primary peer-checked:bg-mint peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">{value}</span>
    </label>
  );
}

export function SchedulePage({ p }: { p: PropertyDetail }) {
  // The property page sends the day and unit the visitor picked: ?date=YYYY-MM-DD&unit=...
  const params = useSearchParams();
  const date = params.get("date") ?? "";
  const prefill = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "";
  const unit = params.get("unit") ?? "";
  const unitPrefill = p.unitTypes.some((u) => u.name === unit) ? unit : "";

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState("");
  const today = new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10); // today in India

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/properties/${p.id}/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) setError(apiError(res, body));
      else setTicket(body?.ticket ?? "sent");
    } catch {
      setError(NETWORK_ERROR);
    }
    setBusy(false);
  }

  if (ticket) {
    return (
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-32 md:grid-cols-12">
        <PropertyAside p={p} />
        <section className="md:col-span-7">
          <div className="space-y-4 rounded-[2rem] bg-card p-8 text-center shadow-soft ring-1 ring-border md:p-10">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h1 className="text-3xl font-bold">Request sent</h1>
            <p className="text-sm text-muted-foreground">The {p.name} team will contact you soon to confirm your viewing.</p>
            {ticket !== "sent" && <p className="text-sm">Your ticket: <span className="font-mono font-semibold">{ticket}</span></p>}
            <Link href={`/properties/${p.id}`} className="inline-block rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-ink">Back to property</Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-32 md:grid-cols-12">
      <PropertyAside p={p} />
      <section className="md:col-span-7">
        <div className="rounded-[2rem] bg-card p-8 shadow-soft ring-1 ring-border md:p-10">
          <form onSubmit={submit} className="space-y-6">
            <div>
              <span className="rounded-full bg-mint px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">Viewing</span>
              <h1 className="mt-4 text-3xl font-bold md:text-4xl">Schedule a viewing</h1>
              <p className="mt-2 text-sm text-muted-foreground">Choose a convenient time to tour {p.name}</p>
            </div>

            <div className="space-y-4">
              <Field label="Full name *" Icon={UserRound}><input name="name" required placeholder="John Doe" autoComplete="name" className={box} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email *" Icon={Mail}><input name="email" required type="email" placeholder="you@example.com" autoComplete="email" className={box} /></Field>
                <Field label="Phone number *" Icon={Phone}><input name="phone" required type="tel" placeholder="98765 43210" autoComplete="tel" className={box} /></Field>
              </div>
              {p.unitTypes.length > 0 && (
                <Field label="Unit" Icon={Building2}>
                  <select name="unit" defaultValue={unitPrefill} className={`${box} appearance-none`}>
                    <option value="">Any unit</option>
                    {p.unitTypes.map((u) => <option key={u.name} value={u.name}>{u.name}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </Field>
              )}
            </div>

            <div className="space-y-3 border-t pt-6">
              <p className="text-sm font-semibold">Viewing specifications</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <fieldset className="space-y-1.5">
                  <legend className="mb-1.5 text-sm font-medium">Viewing type</legend>
                  <div className="flex flex-wrap gap-2">
                    <TypePill value="In-Person" Icon={MapPin} defaultChecked />
                    <TypePill value="Video Tour" Icon={Video} />
                  </div>
                </fieldset>
                <Field label="Preferred date" Icon={CalendarDays}><input name="date" type="date" required min={today} defaultValue={prefill >= today ? prefill : ""} className={box} /></Field>
              </div>
            </div>

            <label className="block space-y-1.5 text-sm font-medium">Message / notes
              <textarea name="message" rows={4} placeholder="Anything we should know? (e.g. specific timing, questions)" className="w-full resize-none rounded-2xl border bg-background px-4 py-3 text-sm font-normal outline-none transition-shadow placeholder:text-muted-foreground/70 focus:ring-2 focus:ring-ring" />
            </label>

            <div className="space-y-3">
              {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-5 py-3 text-sm text-destructive">{error}</p>}
              <button type="submit" disabled={busy} className="group flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-sm font-medium text-primary-foreground shadow-soft transition-colors hover:bg-ink disabled:opacity-60">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />}{busy ? "Sending…" : "Schedule viewing"}{!busy && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
              </button>
              <p className="text-center text-xs text-muted-foreground">
                By scheduling, you agree to our <Link href="/legal/terms" className="underline hover:text-foreground">terms</Link> &amp; <Link href="/legal/privacy" className="underline hover:text-foreground">privacy policy</Link>
              </p>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
