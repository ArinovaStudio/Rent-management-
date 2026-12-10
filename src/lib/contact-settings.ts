import { DEFAULT_HOURS, normalizeHours, type SupportHours } from "./support-hours";

export const CONTACT_KEY = "contact";

export const TOPIC_IDS = ["rent", "owner", "partner", "press"] as const;
export type TopicId = (typeof TOPIC_IDS)[number];
export const TOPIC_LABEL: Record<TopicId, string> = { rent: "Rent or buy", owner: "List a property", partner: "Partnerships", press: "Press" };

export type ContactSettings = {
  phone: string;
  lines: Record<TopicId, { email: string; reply: string }>; // direct line card, one per topic
  hours: SupportHours;
};

const DEFAULT: ContactSettings = {
  phone: "+91 80 4000 1234",
  lines: {
    rent: { email: "homes@urbanrealestate.in", reply: "Replies in ~2 hrs" },
    owner: { email: "owners@urbanrealestate.in", reply: "Replies in ~4 hrs" },
    partner: { email: "partners@urbanrealestate.in", reply: "Replies in 1 day" },
    press: { email: "press@urbanrealestate.in", reply: "Replies in 1 day" },
  },
  hours: DEFAULT_HOURS,
};

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function normalizeContact(raw: unknown): ContactSettings {
  if (!raw) return DEFAULT;
  const r = obj(raw), lines = obj(r.lines);
  return {
    phone: str(r.phone, 30),
    lines: Object.fromEntries(TOPIC_IDS.map((k) => [k, { email: str(obj(lines[k]).email, 100), reply: str(obj(lines[k]).reply, 40) }])) as ContactSettings["lines"],
    hours: normalizeHours(r.hours),
  };
}
