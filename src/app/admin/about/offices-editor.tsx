"use client";
import { Plus, Trash2 } from "lucide-react";
import { Panel } from "@/components/admin/AdminShell";
import { PHONE_ERROR, typedPhone, validPhone } from "@/lib/phone";
import type { Office } from "@/lib/about-settings";
import { OFFICE_HOURS } from "@/lib/support-hours";
import { HoursEditor } from "../contact/hours-editor";

const input = "w-full rounded-2xl bg-secondary px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";
const pill = "rounded-full px-4 py-2 text-sm font-medium";
// [key, label, example]
const OFFICE_FIELDS = [["city", "City *", "Pune"], ["address", "Address", "Koregaon Park, Lane 6"], ["phone", "Phone", "+91 20 4000 2200"], ["people", "People", "22"], ["map", "Map location (optional)", "18.5362,73.8940 or place name"]] as const;

const newOffice: Office = { city: "", address: "", hq: false, hours: OFFICE_HOURS, phone: "", people: 0, map: "" };

// Used by both the About and the Contact editor.
export function OfficesEditor({ offices, onChange }: { offices: Office[]; onChange: (next: Office[]) => void }) {
  const editOffice = (i: number, patch: Partial<Office>) => onChange(offices.map((o, n) => (n === i ? { ...o, ...patch } : o)));
  return (
    <>
          {offices.map((o, i) => (
            <Panel key={i} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-medium">{o.city || "New office"}</h2>
                <button type="button" onClick={() => { if (confirm("Delete this office?")) onChange(offices.filter((_, n) => n !== i)); }} className="flex items-center gap-1 text-sm text-rose-700"><Trash2 className="h-4 w-4" />Delete</button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {OFFICE_FIELDS.map(([k, label, ph]) => (
                  <label key={k} className="block text-sm font-medium">{label}<input type={k === "people" ? "number" : "text"} min={0} className={`${input} mt-1.5 font-normal`} placeholder={ph} value={o[k]} onChange={(e) => editOffice(i, { [k]: k === "people" ? Number(e.target.value) : k === "phone" ? typedPhone(e.target.value) : e.target.value })} />{k === "phone" && !validPhone(o.phone) && <span role="alert" className="mt-1 block text-xs font-normal text-rose-700">{PHONE_ERROR}</span>}</label>
                ))}
              </div>
              <p className="text-sm font-medium">Office hours</p>
              <HoursEditor bare hours={o.hours} onChange={(hours) => editOffice(i, { hours })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o.hq} onChange={(e) => onChange(offices.map((x, n) => ({ ...x, hq: n === i && e.target.checked }))) } />Headquarters</label>
            </Panel>
          ))}
          <button type="button" onClick={() => onChange([...offices, newOffice])} className={`${pill} flex items-center gap-2 bg-background`}><Plus className="h-4 w-4" />Add office</button>
        </>
  );
}
