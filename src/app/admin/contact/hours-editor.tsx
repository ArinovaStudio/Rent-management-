"use client";
import { Plus, Trash2 } from "lucide-react";
import { Panel } from "@/components/admin/AdminShell";
import { DAYS, TIMES, timeLabel, type Range, type Slot, type SupportHours } from "@/lib/support-hours";

const select = "rounded-2xl bg-secondary px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";
const pill = "rounded-full px-4 py-2 text-sm font-medium";

// Opening time (or Closed / Emergencies only), then closing time
function TimeSelect({ value, onChange }: { value: Slot; onChange: (patch: Partial<Slot>) => void }) {
  const times = TIMES.map((t) => <option key={t} value={t}>{timeLabel(t)}</option>);
  return (
    <>
      <select aria-label="Opens" className={select} value={value.open} onChange={(e) => onChange({ open: e.target.value })}>
        <option value="emergency">Emergencies only</option>
        <option value="closed">Closed</option>
        {times}
      </select>
      {value.open !== "emergency" && value.open !== "closed" && (
        <>
          <span className="text-sm text-muted-foreground">to</span>
          <select aria-label="Closes" className={select} value={value.close} onChange={(e) => onChange({ close: e.target.value })}>{times}</select>
        </>
      )}
    </>
  );
}

// bare = no white box around it (used inside an office card)
export function HoursEditor({ hours, onChange, bare }: { hours: SupportHours; onChange: (next: SupportHours) => void; bare?: boolean }) {
  const Box = bare ? "div" : Panel;
  const editRange = (i: number, patch: Partial<Range>) => onChange({ ...hours, ranges: hours.ranges.map((r, n) => (n === i ? { ...r, ...patch } : r)) });
  const dayOptions = DAYS.map((d, i) => <option key={d} value={i}>{d}</option>);

  return (
    <Box className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {([["range", "Range of days"], ["days", "Individual day timings"]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={hours.mode === k} onClick={() => onChange({ ...hours, mode: k })} className={`${pill} ${hours.mode === k ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{l}</button>
        ))}
      </div>

      {hours.mode === "range" ? (
        <>
          {hours.ranges.map((r, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <select aria-label="From day" className={select} value={r.from} onChange={(e) => editRange(i, { from: Number(e.target.value) })}>{dayOptions}</select>
              <span className="text-sm text-muted-foreground">–</span>
              <select aria-label="To day" className={select} value={r.to} onChange={(e) => editRange(i, { to: Number(e.target.value) })}>{dayOptions}</select>
              <span className="w-3" />
              <TimeSelect value={r} onChange={(patch) => editRange(i, patch)} />
              <button type="button" aria-label="Delete row" onClick={() => onChange({ ...hours, ranges: hours.ranges.filter((_, n) => n !== i) })} className="ml-auto text-rose-700"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {hours.ranges.length < 7 && (
            <button type="button" onClick={() => onChange({ ...hours, ranges: [...hours.ranges, { from: 0, to: 4, open: "09:00", close: "18:00" }] })} className={`${pill} flex items-center gap-2 bg-secondary`}><Plus className="h-4 w-4" />Add range</button>
          )}
        </>
      ) : (
        hours.days.map((d, i) => (
          <div key={DAYS[i]} className="flex flex-wrap items-center gap-2">
            <span className="w-28 text-sm font-medium">{DAYS[i]}</span>
            <TimeSelect value={d} onChange={(patch) => onChange({ ...hours, days: hours.days.map((x, n) => (n === i ? { ...x, ...patch } : x)) })} />
          </div>
        ))
      )}
    </Box>
  );
}
