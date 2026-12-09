"use client";

import { useState } from "react";
import { inr } from "./shared";

export function Estimator() {
  const [type, setType] = useState<"Apartment" | "PG" | "Villa">("Apartment");
  const [units, setUnits] = useState(4);
  const base = { Apartment: 32000, PG: 13000, Villa: 150000 }[type];
  const monthly = base * units * 0.94;
  return (
    <div className="rounded-3xl bg-card p-8 shadow-soft">
      <div className="flex flex-wrap gap-2">
        {(["Apartment", "PG", "Villa"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} className={`rounded-full px-4 py-2 text-sm font-medium ${type === t ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{t}</button>
        ))}
      </div>
      <label className="mt-6 block">
        <span className="flex justify-between text-sm"><span>{type === "PG" ? "Beds" : "Units"}</span><span className="font-semibold">{units}</span></span>
        <input type="range" min={1} max={type === "PG" ? 150 : 60} value={units} onChange={(e) => setUnits(Number(e.target.value))} className="mt-2 w-full accent-primary" />
      </label>
      <div className="mt-8 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-mint p-5"><p className="text-sm text-muted-foreground">Est. monthly</p><p className="font-display text-2xl font-bold text-primary">{inr(monthly)}</p></div>
        <div className="rounded-2xl bg-blush p-5"><p className="text-sm text-muted-foreground">Est. yearly</p><p className="font-display text-2xl font-bold">{inr(monthly * 12)}</p></div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Assumes 94% occupancy.</p>
    </div>
  );
}
