export const HOME_KEY = "home";

export type TypeKey = "Apartment" | "PG" | "Building";
export const TYPE_KEYS: TypeKey[] = ["Apartment", "PG", "Building"];
export const TYPE_LABEL: Record<TypeKey, string> = { Apartment: "Apartments", PG: "PGs & co-living", Building: "Buildings" };

export type SectionKey = "types" | "popular" | "howItWorks" | "budget" | "tenantPortal" | "testimonials";
export const SECTION_LABEL: Record<SectionKey, string> = {
  types: "Property type tiles",
  popular: "Popular properties",
  howItWorks: "How it works (3 steps)",
  budget: "Know your budget (EMI calculator)",
  tenantPortal: "Tenant portal preview",
  testimonials: "Testimonials",
};

export type HomeSettings = {
  banner: { enabled: boolean; text: string; linkLabel: string; linkHref: string };
  hero: { eyebrow: string; headline: string; subtext: string; images: [string, string, string] }; // "" = built-in photo
  cities: { mode: "auto" | "manual"; list: string[] };
  types: Record<TypeKey, { show: boolean; image: string }>;
  popular: { title: string; mode: "views" | "manual" | "newest"; count: number; ids: string[] };
  sections: Record<SectionKey, boolean>;
  cta: { title: string };
};

export const DEFAULT_HOME: HomeSettings = {
  banner: { enabled: false, text: "", linkLabel: "", linkHref: "" },
  hero: { eyebrow: "For renters", headline: "Find a home you'll love living in.", subtext: "Verified homes to rent. Zero brokerage.", images: ["", "", ""] },
  cities: { mode: "auto", list: [] },
  types: { Apartment: { show: true, image: "" }, PG: { show: true, image: "" }, Building: { show: true, image: "" } },
  popular: { title: "Popular right now", mode: "views", count: 6, ids: [] },
  sections: { types: true, popular: true, howItWorks: true, budget: true, tenantPortal: true, testimonials: true },
  cta: { title: "Ready when you are." },
};

const IMG = /^images\/home\/[a-f0-9]+\.(jpg|png|webp)$/;
const str = (v: unknown, fallback: string, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const img = (v: unknown) => (typeof v === "string" && IMG.test(v) ? v : "");
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const list = (v: unknown, max: number, len: number) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim().slice(0, len)).filter(Boolean).slice(0, max) : []);
const href = (v: unknown) => { const s = str(v, "", 300); return s.startsWith("/") || s.startsWith("https://") ? s : ""; };

// Turns whatever is in the database (or sent by the editor) into valid settings. Anything missing falls back to the defaults.
export function normalizeHomeSettings(raw: unknown): HomeSettings {
  const r = obj(raw), d = DEFAULT_HOME;
  const banner = obj(r.banner), hero = obj(r.hero), cities = obj(r.cities), types = obj(r.types), pop = obj(r.popular), sec = obj(r.sections), cta = obj(r.cta);
  const heroImgs = Array.isArray(hero.images) ? hero.images : [];
  const count = Number(pop.count);
  return {
    banner: { enabled: bool(banner.enabled, d.banner.enabled), text: str(banner.text, "", 160), linkLabel: str(banner.linkLabel, "", 30), linkHref: href(banner.linkHref) },
    hero: {
      eyebrow: str(hero.eyebrow, d.hero.eyebrow, 40),
      headline: str(hero.headline, d.hero.headline, 90) || d.hero.headline,
      subtext: str(hero.subtext, d.hero.subtext, 160),
      images: [img(heroImgs[0]), img(heroImgs[1]), img(heroImgs[2])],
    },
    cities: { mode: cities.mode === "manual" ? "manual" : "auto", list: list(cities.list, 8, 40) },
    types: Object.fromEntries(TYPE_KEYS.map((k) => [k, { show: bool(obj(types[k]).show, true), image: img(obj(types[k]).image) }])) as HomeSettings["types"],
    popular: {
      title: str(pop.title, d.popular.title, 50) || d.popular.title,
      mode: pop.mode === "manual" || pop.mode === "newest" ? pop.mode : "views",
      count: Number.isFinite(count) ? Math.min(12, Math.max(3, Math.round(count))) : d.popular.count,
      ids: list(pop.ids, 12, 40),
    },
    sections: Object.fromEntries((Object.keys(SECTION_LABEL) as SectionKey[]).map((k) => [k, bool(sec[k], true)])) as HomeSettings["sections"],
    cta: { title: str(cta.title, d.cta.title, 80) || d.cta.title },
  };
}

export function usedImages(s: HomeSettings): string[] {
  return [...s.hero.images, ...TYPE_KEYS.map((k) => s.types[k].image)].filter(Boolean);
}
