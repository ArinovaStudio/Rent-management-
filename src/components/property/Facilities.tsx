"use client";

import { useState } from "react";
import {
  Dumbbell, Waves, Car, ShieldCheck, Wifi, Zap, Droplets, Trees, Baby, Utensils, WashingMachine, Cctv, Flame, ArrowUpDown,
  Wind, Sofa, Refrigerator, Tv, BookOpen, Check, ChevronDown,
} from "lucide-react";
import type { PropertyDetail } from "@/lib/public-properties";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// Pick an icon from the amenity's name. Anything unknown gets a tick.
const ICONS: [RegExp, typeof Check][] = [
  [/gym|fitness/i, Dumbbell], [/pool/i, Waves], [/park/i, Car], [/cctv|camera/i, Cctv], [/security|guard/i, ShieldCheck],
  [/wi-?fi|internet/i, Wifi], [/power|backup|inverter/i, Zap], [/water|geyser/i, Droplets], [/garden|green|tree/i, Trees],
  [/play|kids/i, Baby], [/meal|kitchen|food/i, Utensils], [/laundry|washing/i, WashingMachine], [/lift|elevator/i, ArrowUpDown],
  [/\bac\b|air cond|cooling/i, Wind], [/fridge|refrigerator/i, Refrigerator], [/\btv\b/i, Tv], [/study|library|co-?work/i, BookOpen],
  [/fire/i, Flame], [/furnish|wardrobe/i, Sofa],
];
const iconFor = (name: string) => ICONS.find(([re]) => re.test(name))?.[1] ?? Check;

export function FacilitiesSection({ p }: { p: PropertyDetail }) {
  const charged = new Map(p.extraCharges.map((c) => [c.name, c.charge]));
  const included = p.amenities.filter((a) => !charged.has(a));
  const empty = p.amenities.length === 0 && p.features.length === 0;
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Facilities</p>
      <h2 className="mt-2 text-3xl font-bold">What you get at {p.name}</h2>

      {empty && <p className="mt-4 rounded-3xl bg-secondary p-6 text-sm text-muted-foreground">The owner has not listed facilities for this property yet.</p>}

      {included.length > 0 && (
        <>
          <h3 className="mt-6 text-lg font-semibold">Included in your rent</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {included.map((a) => {
              const Icon = iconFor(a);
              return (
                <div key={a} className="flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-mint"><Icon className="h-5 w-5 text-primary" /></span>
                  <p className="min-w-0 font-semibold">{a}</p>
                </div>
              );
            })}
          </div>
        </>
      )}

      {p.extraCharges.length > 0 && (
        <>
          <h3 className="mt-8 text-lg font-semibold">Paid separately</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {p.extraCharges.map(({ name, charge }) => {
              const Icon = iconFor(name);
              return (
                <div key={name} className="flex items-center gap-4 rounded-3xl bg-blush p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-card"><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0"><p className="font-semibold">{name}</p><p className="text-sm text-muted-foreground">{inr(charge)} / month</p></div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {p.features.length > 0 && (
        <>
          <h3 className="mt-8 text-lg font-semibold">Features & finishes</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.features.map((f) => <li key={f} className="flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm"><Check className="h-4 w-4 text-primary" />{f}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}

const faqs = [
  ["Is the deposit refundable?", "Yes. It is returned within 7 days of move-out after a joint inspection, minus any damages."],
  ["Can I visit before booking?", "Yes — pick an in-person or video tour slot from the panel on the right."],
  ["What is the minimum lease?", "11 months for flats; PGs allow 3 months. Early exit needs 30 days' notice."],
  ["How do I raise a repair?", "Raise a ticket with photos in the tenant portal. Most are fixed within 48 hours."],
];
export function PropertyFaq() {
  const [o, setO] = useState(0);
  return (
    <div>
      <h2 className="text-2xl font-bold">Common questions</h2>
      <div className="mt-4 space-y-2">
        {faqs.map(([q, a], i) => (
          <div key={q} className="rounded-2xl bg-card ring-1 ring-border">
            <button type="button" onClick={() => setO(o === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 p-4 text-left font-medium">{q}<ChevronDown className={`h-4 w-4 shrink-0 transition ${o === i ? "rotate-180" : ""}`} /></button>
            {o === i && <p className="px-4 pb-4 text-sm text-muted-foreground">{a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
