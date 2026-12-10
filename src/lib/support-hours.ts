export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// open is a time like "09:00", or "closed" / "emergency" (then close is not used)
export type Slot = { open: string; close: string };
export type Range = Slot & { from: number; to: number }; // 0 = Monday
export type SupportHours = { mode: "range" | "days"; ranges: Range[]; days: Slot[] };

export const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

export const timeLabel = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? ":30" : ""} ${h < 12 ? "AM" : "PM"}`;
};

const slotText = (s: Slot) => (s.open === "closed" ? "Closed" : s.open === "emergency" ? "Emergencies only" : `${timeLabel(s.open)} – ${timeLabel(s.close)}`);

const weekday: Slot = { open: "09:00", close: "20:00" };
const saturday: Slot = { open: "10:00", close: "18:00" };
const sunday: Slot = { open: "emergency", close: "18:00" };

export const DEFAULT_HOURS: SupportHours = {
  mode: "range",
  ranges: [{ from: 0, to: 4, ...weekday }, { from: 5, to: 5, ...saturday }, { from: 6, to: 6, ...sunday }],
  days: [weekday, weekday, weekday, weekday, weekday, saturday, sunday],
};

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const slot = (v: unknown, fallback: Slot): Slot => {
  const s = obj(v);
  const open = [...TIMES, "closed", "emergency"].includes(s.open as string) ? (s.open as string) : fallback.open;
  const close = TIMES.includes(s.close as string) ? (s.close as string) : fallback.close;
  return { open, close };
};
const day = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 6 ? (v as number) : 0);

// Anything missing or in the old typed-text format falls back to the defaults.
export function normalizeHours(raw: unknown): SupportHours {
  const r = obj(raw);
  return {
    mode: r.mode === "days" ? "days" : "range",
    ranges: Array.isArray(r.ranges) ? r.ranges.slice(0, 7).map((x) => ({ from: day(obj(x).from), to: day(obj(x).to), ...slot(x, weekday) })) : DEFAULT_HOURS.ranges,
    days: DEFAULT_HOURS.days.map((d, i) => slot(Array.isArray(r.days) ? r.days[i] : null, d)),
  };
}

// Offices: Monday to Saturday 10–7, Sunday closed
const officeDay: Slot = { open: "10:00", close: "19:00" };
const dayOff: Slot = { open: "closed", close: "19:00" };
export const OFFICE_HOURS: SupportHours = {
  mode: "range",
  ranges: [{ from: 0, to: 5, ...officeDay }, { from: 6, to: 6, ...dayOff }],
  days: [officeDay, officeDay, officeDay, officeDay, officeDay, officeDay, dayOff],
};

export function normalizeOfficeHours(raw: unknown): SupportHours {
  const r = obj(raw);
  if (r.mode) return normalizeHours(r);
  if (!("from" in r)) return OFFICE_HOURS;
  // Saved earlier as one day range: keep it, days outside the range become Closed.
  const from = day(r.from), length = (day(r.to) - from + 7) % 7;
  const open = slot(r, officeDay);
  return { ...OFFICE_HOURS, mode: "days", days: DAYS.map((_, i) => ((i - from + 7) % 7 <= length ? open : dayOff)) };
}

export const dayText = (r: Range) => (r.from === r.to ? DAYS[r.from] : `${DAYS[r.from].slice(0, 3)} – ${DAYS[r.to].slice(0, 3)}`);
function slotsError(used: Slot[]) {
  const bad = used.some((s) => s.open !== "closed" && s.open !== "emergency" && s.close <= s.open);
  return bad ? "Closing time must be after opening time." : "";
}

export const hoursError = (h: SupportHours) => slotsError(h.mode === "range" ? h.ranges : h.days);

// Rows shown on the public pages
export const hourRows = (h: SupportHours) =>
  h.mode === "days"
    ? h.days.map((s, i) => ({ day: DAYS[i], time: slotText(s) }))
    : h.ranges.map((r) => ({ day: dayText(r), time: slotText(r) }));

// Shorter version for office cards: days next to each other with the same time share one row.
export function shortHourRows(h: SupportHours) {
  if (h.mode === "range") return hourRows(h);
  const groups: Range[] = [];
  h.days.forEach((s, i) => {
    const last = groups[groups.length - 1];
    if (last && slotText(last) === slotText(s)) last.to = i;
    else groups.push({ ...s, from: i, to: i });
  });
  return groups.map((r) => ({ day: dayText(r), time: slotText(r) }));
}
