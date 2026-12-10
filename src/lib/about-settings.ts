import { OFFICE_HOURS, normalizeOfficeHours, type SupportHours } from "./support-hours";

export const ABOUT_KEY = "about";

export type Member = { name: string; role: string; city: string; since: string; bio: string; focus: string; email: string; linkedin: string; photo: string };
export type Story = {
  eyebrow: string; heading: string; text: string; image: string; quote: string; quoteBy: string; // image "" = built-in photo
  facts: { value: string; label: string }[];
  timeline: { year: string; title: string; text: string }[];
};
export type Office = { city: string; address: string; hq: boolean; hours: SupportHours; phone: string; people: number; map: string };
export const STAT_KEYS = ["homes", "owners", "residents", "cities"] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stat = { label: string; value: string }; // value "" = live count from the database
export type AboutSettings = { story: Story; team: Member[]; offices: Office[]; stats: Record<StatKey, Stat> };

const STAT_LABEL: Record<StatKey, string> = { homes: "Homes listed", owners: "Owners", residents: "Residents", cities: "Cities" };

const member = (name: string, role: string, city: string, since: string, bio: string, focus: string): Member => ({ name, role, city, since, bio, focus, email: "", linkedin: "", photo: "" });
const office = (city: string, address: string, hq: boolean, hours: SupportHours, phone: string, people: number): Office => ({ city, address, hq, hours, phone, people, map: "" });

// Shown until the Super Admin saves the page for the first time.
const DEFAULT_TEAM = [
  member("Zara Malik", "Co-founder & CEO", "Bengaluru", "2019", "Ran a family rental business for a decade before starting Urban to fix broker-led renting.", "Strategy, Partnerships, Owner growth"),
  member("Nikhil Shah", "Co-founder & CTO", "Bengaluru", "2019", "Built payments systems at two fintechs; now leads the marketplace and platform engineering.", "Platform, Payments, Security"),
  member("Priya Nair", "Head of Operations", "Pune", "2020", "Oversees verification, field visits and move-ins across all 14 cities.", "Verification, Field ops, Quality"),
  member("Omar Siddiqui", "Head of Product", "Mumbai", "2021", "Shapes the tenant portal and owner dashboard from hundreds of user interviews.", "Roadmap, Research, Portal"),
  member("Ritu Verma", "Owner Success", "Hyderabad", "2022", "Helps owners go from first listing to fully occupied buildings.", "Onboarding, Pricing, Support"),
  member("Arjun Menon", "Design Lead", "Bengaluru", "2021", "Leads the design system behind every screen owners and residents use.", "Design system, UX, Brand"),
  member("Leela Das", "Tenant Experience", "Pune", "2022", "Makes sure repairs get fixed and residents feel heard after move-in.", "Resident care, Repairs, Feedback"),
  member("Kunal Bose", "Engineering", "Mumbai", "2023", "Works on search, listings and the map that powers property discovery.", "Search, Maps, Performance"),
];
const DEFAULT_OFFICES = [
  office("Mumbai", "Powai, Hiranandani", false, OFFICE_HOURS, "+91 22 4000 2200", 34),
  office("Pune", "Koregaon Park, Lane 6", false, OFFICE_HOURS, "+91 20 4000 2200", 22),
  office("Hyderabad", "Gachibowli, Financial District", false, OFFICE_HOURS, "+91 40 4000 2200", 18),
  office("Bengaluru", "12 Residency Road", true, OFFICE_HOURS, "+91 80 4000 2200", 96),
];

const DEFAULT_STORY: Story = {
  eyebrow: "Our story",
  heading: "From 12 flats to 14 cities.",
  text: "We started Urban after one too many brokers, lost deposits and repair requests that went nowhere. The fix wasn't another listings site — it was giving owners, managers and tenants the same tools and the same information.",
  image: "",
  quote: "We wanted renting to feel like checking into a good hotel — clear, fair and looked after.",
  quoteBy: "Zara Malik, Co-founder",
  facts: [{ value: "7 yrs", label: "Building Urban" }, { value: "₹0", label: "Brokerage" }, { value: "4.8★", label: "Resident rating" }],
  timeline: [
    { year: "2019", title: "Started in Bengaluru", text: "Three friends tired of broker fees list their first 12 flats." },
    { year: "2021", title: "Tenant portal launches", text: "Rent, bills and repairs move online for 1,000 residents." },
    { year: "2023", title: "Owner platform", text: "Leads, tasks and announcements for owners and managers." },
    { year: "2025", title: "14 cities", text: "Expansion to Pune, Mumbai, Hyderabad, Goa and more." },
    { year: "2026", title: "Buy & sell", text: "Homes for sale join rentals on the same marketplace." },
  ],
};

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const img = (v: unknown) => (typeof v === "string" && /^images\/home\/[a-f0-9]+\.(jpg|png|webp)$/.test(v) ? v : "");

function normalizeStory(raw: unknown): Story {
  if (!raw) return DEFAULT_STORY;
  const s = obj(raw);
  return {
    eyebrow: str(s.eyebrow, 40), heading: str(s.heading, 90), text: str(s.text, 600), image: img(s.image),
    quote: str(s.quote, 220), quoteBy: str(s.quoteBy, 60),
    facts: (Array.isArray(s.facts) ? s.facts : []).slice(0, 3).map(obj).map((x) => ({ value: str(x.value, 12), label: str(x.label, 30) })),
    timeline: (Array.isArray(s.timeline) ? s.timeline : []).slice(0, 20).map(obj)
      .map((x) => ({ year: str(x.year, 12), title: str(x.title, 60), text: str(x.text, 200) }))
      .filter((x) => x.year || x.title || x.text),
  };
}

export const usedPhotos = (a: AboutSettings) => [a.story.image, ...a.team.map((m) => m.photo)].filter(Boolean);

// Cleans whatever is in the database (or sent by the editor). Rows without a name / city are dropped.
export function normalizeAbout(raw: unknown): AboutSettings {
  const r = obj(raw), stats = obj(r.stats);
  const team = Array.isArray(r.team) ? r.team : DEFAULT_TEAM;
  const offices = Array.isArray(r.offices) ? r.offices : DEFAULT_OFFICES;
  return {
    story: normalizeStory(r.story),
    team: team.slice(0, 40).map(obj).map((m) => ({
      name: str(m.name, 60), role: str(m.role, 60), city: str(m.city, 40), since: str(m.since, 10),
      bio: str(m.bio, 300), focus: str(m.focus, 120), email: str(m.email, 100),
      linkedin: str(m.linkedin, 200).startsWith("https://") ? str(m.linkedin, 200) : "",
      photo: img(m.photo),
    })).filter((m) => m.name),
    offices: offices.slice(0, 12).map(obj).map((o) => ({
      city: str(o.city, 40), address: str(o.address, 160), hq: o.hq === true, hours: normalizeOfficeHours(o.hours),
      phone: str(o.phone, 30), people: Math.max(0, Math.round(Number(o.people) || 0)), map: str(o.map, 160),
    })).filter((o) => o.city),
    stats: Object.fromEntries(STAT_KEYS.map((k) => [k, { label: str(obj(stats[k]).label, 30) || STAT_LABEL[k], value: str(obj(stats[k]).value, 12) }])) as AboutSettings["stats"],
  };
}
