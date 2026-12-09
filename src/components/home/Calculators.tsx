"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { inr } from "./shared";

function Range({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm"><span>{label}</span><span className="font-semibold">{fmt(value)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-primary" />
    </label>
  );
}

export function EmiCalculator() {
  const [amt, setAmt] = useState(8000000);
  const [rate, setRate] = useState(8.5);
  const [yrs, setYrs] = useState(20);
  const r = rate / 1200, n = yrs * 12;
  const emi = (amt * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return (
    <div className="rounded-3xl bg-card p-8">
      <p className="font-display text-xl font-semibold">Home loan EMI</p>
      <div className="mt-6 space-y-5">
        <Range label="Loan amount" value={amt} min={1000000} max={30000000} step={100000} onChange={setAmt} fmt={inr} />
        <Range label="Interest rate" value={rate} min={6} max={12} step={0.1} onChange={setRate} fmt={(v) => `${v.toFixed(1)}%`} />
        <Range label="Tenure" value={yrs} min={5} max={30} step={1} onChange={setYrs} fmt={(v) => `${v} yrs`} />
      </div>
      <div className="mt-8 rounded-2xl bg-mint p-5"><p className="text-sm text-muted-foreground">Monthly EMI</p><p className="font-display text-3xl font-bold text-primary">{inr(emi)}</p></div>
    </div>
  );
}

export function Affordability() {
  const [income, setIncome] = useState(150000);
  const rent = income * 0.3;
  const remaining = income - rent;
  return (
    <div className="flex h-full flex-col rounded-3xl bg-card p-8">
      <p className="font-display text-xl font-semibold">How much rent can I afford?</p>
      <p className="mt-2 text-sm text-muted-foreground">A simple guide using 30% of your monthly take-home.</p>
      <div className="mt-6"><Range label="Monthly take-home" value={income} min={20000} max={600000} step={5000} onChange={setIncome} fmt={inr} /></div>
      <div className="mt-8 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-mint p-5"><p className="text-sm text-muted-foreground">Comfortable rent</p><p className="font-display text-2xl font-bold text-primary">{inr(rent)}</p></div>
        <div className="rounded-2xl bg-blush p-5"><p className="text-sm text-muted-foreground">Deposit (≈2 months)</p><p className="font-display text-2xl font-bold">{inr(rent * 2)}</p></div>
      </div>
      <div className="mt-5 rounded-2xl bg-secondary p-4">
        <div className="flex items-center justify-between gap-3 text-sm"><span className="text-muted-foreground">Left for savings & expenses</span><span className="font-semibold">{inr(remaining)}</span></div>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-card" aria-hidden="true"><span className="w-[30%] bg-primary" /><span className="flex-1 bg-accent" /></div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>30% rent</span><span>70% everything else</span></div>
      </div>
      <Link href={{ pathname: "/properties", query: { listing: "rent" } }} className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5">See homes in budget <ArrowRight className="h-4 w-4" /></Link>
    </div>
  );
}
