"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { formatPrice, type Property } from "@/data/properties";

const field = "w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring";

export function InquirePage({ p }: { p: Property }) {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-32 md:grid-cols-12">
      <aside className="md:col-span-5">
        <Link href={`/properties/${p.id}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />Back to listing</Link>
        <img src={p.cover} alt={p.name} className="mt-6 aspect-[4/3] w-full rounded-3xl object-cover" />
        <h2 className="mt-6 text-3xl font-bold">{p.name}</h2>
        <p className="text-muted-foreground">{p.locality}, {p.city}</p>
        <p className="mt-2 font-display text-xl font-semibold text-primary">{formatPrice(p)}</p>
      </aside>
      <section className="md:col-span-7">
        <div className="rounded-[2rem] bg-cream p-8 md:p-10">
          {sent ? (
            <div className="py-16 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
              <h1 className="mt-6 text-3xl font-bold">Enquiry sent</h1>
              <p className="mt-3 text-muted-foreground">The property manager will call you within one working day.</p>
              <Link href="/properties" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">Browse more</Link>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Enquiry</p>
                <h1 className="mt-3 text-4xl font-bold">Book a viewing</h1>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">Full name<input required className={field} /></label>
                <label className="space-y-2 text-sm font-medium">Phone<input required type="tel" className={field} /></label>
              </div>
              <label className="block space-y-2 text-sm font-medium">Email<input required type="email" className={field} /></label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">Move-in date<input type="date" className={field} /></label>
                <label className="space-y-2 text-sm font-medium">How did you hear about us?
                  <select className={field} defaultValue="website"><option value="website">Website</option><option value="referral">Referral</option><option value="walkin">Walk-in</option><option value="other">Other</option></select>
                </label>
              </div>
              <label className="block space-y-2 text-sm font-medium">Message<textarea rows={4} className={field} placeholder="Anything we should know?" /></label>
              <button className="w-full rounded-full bg-primary px-6 py-4 text-sm font-medium text-primary-foreground">Send enquiry</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
