"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { apiError, NETWORK_ERROR } from "@/lib/api-error";
import { formatPrice, type Property } from "@/data/properties";

export const field = "w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring";

export function PropertyAside({ p }: { p: Property }) {
  return (
    <aside className="md:col-span-5">
      <Link href={`/properties/${p.id}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />Back to listing</Link>
      <img src={p.cover} alt={p.name} className="mt-6 aspect-[4/3] w-full rounded-3xl object-cover" />
      <h2 className="mt-6 text-3xl font-bold">{p.name}</h2>
      <p className="text-muted-foreground">{p.locality}, {p.city}</p>
      <p className="mt-2 font-display text-xl font-semibold text-primary">{formatPrice(p)}</p>
    </aside>
  );
}

export function InquirePage({ p }: { p: Property }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/properties/${p.id}/inquiries`, {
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
          <div className="space-y-4 rounded-[2rem] bg-cream p-8 text-center md:p-10">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h1 className="text-3xl font-bold">Enquiry sent</h1>
            <p className="text-sm text-muted-foreground">The {p.name} team will get back to you soon.</p>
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
        <div className="rounded-[2rem] bg-cream p-8 md:p-10">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Enquiry</p>
              <h1 className="mt-3 text-4xl font-bold">Send an enquiry</h1>
            </div>
            <label className="block space-y-2 text-sm font-medium">Full name *<input name="name" required className={field} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">Email *<input name="email" required type="email" className={field} /></label>
              <label className="space-y-2 text-sm font-medium">Phone number<input name="phone" type="tel" className={field} /></label>
            </div>
            <label className="block space-y-2 text-sm font-medium">Message / notes<textarea name="message" rows={4} className={field} placeholder="Anything we should know?" /></label>
            {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-5 py-3 text-sm text-destructive">{error}</p>}
            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-sm font-medium text-primary-foreground disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? "Sending…" : "Send enquiry"}</button>
          </form>
        </div>
      </section>
    </div>
  );
}
