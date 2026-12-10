"use client";
import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "@/lib/toast";
import { Panel } from "@/components/admin/AdminShell";
import type { Office } from "@/lib/about-settings";
import { TOPIC_IDS, TOPIC_LABEL, type ContactSettings } from "@/lib/contact-settings";
import { PHONE_ERROR, typedPhone, validPhone } from "@/lib/phone";
import { hoursError } from "@/lib/support-hours";
import { HoursEditor } from "./hours-editor";
import { OfficesEditor } from "../about/offices-editor";

const input = "w-full rounded-2xl bg-secondary px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";
const pill = "rounded-full px-4 py-2 text-sm font-medium";
const TABS = [["line", "Direct line"], ["hours", "Support hours"], ["offices", "Offices"]] as const;

export function ContactEditor({ initial, initialOffices }: { initial: ContactSettings; initialOffices: Office[] }) {
  const [s, setS] = useState(initial);
  const [offices, setOffices] = useState(initialOffices);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("line");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const set = (patch: Partial<ContactSettings>) => { setS((p) => ({ ...p, ...patch })); setDirty(true); };

  async function save() {
    if (offices.some((o) => !o.city.trim())) return toast("Fill every office city, or delete the empty card.", "error");
    if (![s.phone, ...offices.map((o) => o.phone)].every(validPhone)) return toast(PHONE_ERROR, "error");
    if (hoursError(s.hours)) return toast(hoursError(s.hours), "error");
    const badTime = offices.map((o) => hoursError(o.hours)).find(Boolean);
    if (badTime) return toast(badTime, "error");
    setSaving(true);
    const res = await fetch("/api/admin/contact", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contact: s, offices }) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return toast(data.error ?? "Could not save.", "error");
    setS(data.contact); setOffices(data.offices); setDirty(false);
    toast("Contact page updated.");
  }

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`${pill} ${tab === k ? "bg-primary text-primary-foreground" : "bg-background"}`}>{l}</button>)}
      </div>

      {tab === "line" && (
        <Panel className="space-y-4">
          <label className="block max-w-sm text-sm font-medium">Phone (same for all topics)<input type="tel" inputMode="tel" placeholder="+91 98765 43210" className={`${input} mt-1.5 font-normal`} value={s.phone} onChange={(e) => set({ phone: typedPhone(e.target.value) })} />{!validPhone(s.phone) && <span role="alert" className="mt-1 block text-xs font-normal text-rose-700">{PHONE_ERROR}</span>}</label>
          {TOPIC_IDS.map((k) => (
            <div key={k} className="grid items-center gap-3 md:grid-cols-[140px_1fr_1fr]">
              <span className="text-sm font-medium">{TOPIC_LABEL[k]}</span>
              <input type="email" aria-label={`${TOPIC_LABEL[k]} email`} placeholder="Email" className={input} value={s.lines[k].email} onChange={(e) => set({ lines: { ...s.lines, [k]: { ...s.lines[k], email: e.target.value } } })} />
              <input aria-label={`${TOPIC_LABEL[k]} reply time`} placeholder="Replies in 1 day" className={input} value={s.lines[k].reply} onChange={(e) => set({ lines: { ...s.lines, [k]: { ...s.lines[k], reply: e.target.value } } })} />
            </div>
          ))}
        </Panel>
      )}

      {tab === "hours" && <HoursEditor hours={s.hours} onChange={(hours) => set({ hours })} />}

      {tab === "offices" && (
        <>
          <p className="text-sm text-muted-foreground">These offices also show on the About page.</p>
          <OfficesEditor offices={offices} onChange={(next) => { setOffices(next); setDirty(true); }} />
        </>
      )}

      <div className="sticky bottom-4 z-20 ml-auto flex w-fit items-center gap-3 rounded-3xl border bg-background/95 px-4 py-2.5 shadow-lg">
        <a href="/contact" target="_blank" rel="noopener noreferrer" className={`${pill} bg-secondary`}>View page</a>
        <button type="button" disabled={saving || !dirty} onClick={save} className={`${pill} flex items-center gap-2 bg-primary text-primary-foreground disabled:opacity-50`}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save changes
        </button>
      </div>
    </div>
  );
}
