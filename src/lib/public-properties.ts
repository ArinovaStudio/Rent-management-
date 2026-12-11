import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { flatOpen } from "@/lib/occupancy";
import { catName } from "@/lib/pg-config";
import { amenityCharges } from "@/lib/amenity-charges";
import { PLATFORM_LISTER } from "@/lib/property-fields";
import { AMENITY_FILTERS, FURNISHING_FILTERS, PAGE_SIZE, TYPE_FILTERS } from "@/lib/listing-filters";
import { type Property, type PropertyType } from "@/data/properties";
import { HOME_KEY, TYPE_KEYS, normalizeHomeSettings, type HomeSettings, type TypeKey } from "@/lib/home-settings";

// Live = switched on (the admin active / inactive toggle). No approval or publish step.
const LIVE = { isActive: true } satisfies Prisma.PropertyWhereInput;

const DB_TYPES: Record<string, ("PG" | "APARTMENT" | "FLAT" | "BUILDING")[]> = { PG: ["PG"], Building: ["BUILDING"], Apartment: ["APARTMENT", "FLAT"] };
const TYPE: Record<string, PropertyType> = { PG: "PG", BUILDING: "Building", APARTMENT: "Apartment", FLAT: "Apartment" };
const FURNISH: Record<string, NonNullable<Property["furnishing"]>> = { FURNISHED: "Furnished", SEMI_FURNISHED: "Semi-furnished", UNFURNISHED: "Unfurnished" };
const FURNISH_DB: Record<string, string> = { Furnished: "FURNISHED", "Semi-furnished": "SEMI_FURNISHED", Unfurnished: "UNFURNISHED" };
const FACE: Record<string, string> = { N: "North", NE: "North-east", E: "East", SE: "South-east", S: "South", SW: "South-west", W: "West", NW: "North-west" };

const ROOM_SELECT = {
  label: true, capacity: true, rent: true, ac: true, isActive: true, roomType: true, closedToNew: true, sizeSqm: true, bedrooms: true,
  _count: { select: { allocations: { where: { status: "ACTIVE" } } } },
} satisfies Prisma.RoomSelect;

const LIST_SELECT = {
  id: true, name: true, type: true, city: true, district: true, state: true, address: true,
  price: true, pricePerSqm: true, bedrooms: true, bathrooms: true, areaSqft: true, plotSizeSqm: true, featured: true,
  shortDescription: true, amenities: true, furnishing: true, facing: true,
  yearBuilt: true, floors: true, parkingSpaces: true, developer: true, handoverDate: true,
  titleDeedNumber: true, videoUrl: true, videoPath: true, roomLayout: true, bathroomLayout: true, createdAt: true,
  owner: { select: { name: true, role: true, ownerProfile: { select: { legalName: true, accountType: true } } } },
  images: { orderBy: { sortOrder: "asc" }, take: 5, select: { path: true } },
  rooms: { select: ROOM_SELECT },
} satisfies Prisma.PropertySelect;

// Property page: everything above, all photos, and the long fields.
const DETAIL_SELECT = {
  ...LIST_SELECT,
  images: { orderBy: { sortOrder: "asc" }, select: { path: true } },
  description: true, features: true, amenityCharges: true, serviceCharge: true,
  mapUrl: true, latitude: true, longitude: true, nearbyPlaces: true,
  managers: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }], take: 1, select: { manager: { select: { name: true } } } },
  rooms: { select: { ...ROOM_SELECT, id: true, floor: true, images: true } },
  categoryMedia: { where: { mediaType: "IMAGE" }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { capacity: true, path: true } },
} satisfies Prisma.PropertySelect;

type ListRow = Prisma.PropertyGetPayload<{ select: typeof LIST_SELECT }>;
type DetailRow = Prisma.PropertyGetPayload<{ select: typeof DETAIL_SELECT }>;
type RoomRow = ListRow["rooms"][number];

function spot(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { x: 10 + (h % 80), y: 10 + (Math.floor(h / 256) % 80) };
}

function lister(o: ListRow["owner"]) {
  if (o.role === "SUPER_ADMIN") return { title: PLATFORM_LISTER, subtitle: "Listed by the platform" };
  const p = o.ownerProfile;
  return { title: p?.legalName || o.name, subtitle: p ? (p.accountType === "COMPANY" ? "Company" : "Individual owner") : "Property owner" };
}

const living = (r: RoomRow) => r._count.allocations;

function stock(type: string, all: RoomRow[]) {
  const rooms = all.filter((r) => r.isActive);
  const isPg = type === "PG";
  // PG counts beds, everything else counts flats / units
  const units = isPg ? rooms.reduce((s, r) => s + r.capacity, 0) : rooms.length;
  const available = isPg ? rooms.reduce((s, r) => s + Math.max(0, r.capacity - living(r)), 0) : rooms.filter((r) => flatOpen(r, living(r))).length;
  const rents = rooms.map((r) => r.rent).filter((n) => n > 0);
  return { rooms, units, available, minRent: rents.length ? Math.min(...rents) : 0 };
}

const layoutRows = (v: unknown) => (Array.isArray(v) ? v.map((r) => String((r as { type?: unknown })?.type ?? "")).filter(Boolean) : []);
const monthYear = (d: Date) => d.toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
type Highlight = NonNullable<Property["highlights"]>[number];

// What the card shows in its stat row depends on what the property is.
function highlights(p: ListRow, s: ReturnType<typeof stock>, beds: number, baths: number): Highlight[] {
  const out: Highlight[] = [];
  const add = (icon: Highlight["icon"], text: string, ok: unknown) => { if (ok) out.push({ icon, text }); };
  if (p.type === "PG") {
    const caps = s.rooms.map((r) => r.capacity).filter((n) => n > 0);
    const lo = caps.length ? Math.min(...caps) : 0;
    const hi = caps.length ? Math.max(...caps) : 0;
    add("bed", `${s.units} beds`, s.units > 0);
    add("sharing", lo === hi ? `${hi}-sharing` : `${lo}–${hi} sharing`, hi > 0);
    add("floors", `${p.floors} floor${p.floors === 1 ? "" : "s"}`, p.floors);
  } else if (p.type === "BUILDING") {
    add("units", `${s.rooms.length} flats`, s.rooms.length > 0);
    add("floors", `${p.floors} floor${p.floors === 1 ? "" : "s"}`, p.floors);
    add("plot", `${Math.round(p.plotSizeSqm ?? 0)} m² plot`, p.plotSizeSqm);
    add("parking", `${p.parkingSpaces} parking`, p.parkingSpaces);
  } else {
    add("bed", `${beds} bd`, beds > 0);
    add("bath", `${baths} ba`, baths > 0);
    add("area", `${p.areaSqft} ft²`, p.areaSqft);
    add("parking", `${p.parkingSpaces} parking`, p.parkingSpaces);
  }
  return out.slice(0, 4);
}

function toCard(p: ListRow): Property {
  const st = stock(p.type, p.rooms);
  const { units, available, minRent } = st;
  const photos = p.images.map((i) => `/api/uploads/${i.path}`);
  const who = lister(p.owner);
  const isPg = p.type === "PG";
  const rents = new Set(st.rooms.map((r) => r.rent).filter((n) => n > 0));
  // Fall back to the room / bathroom layout when the bedroom / bathroom count was left blank (not for PG: its layout is per floor)
  const beds = p.bedrooms ?? (isPg ? 0 : layoutRows(p.roomLayout).filter((t) => /bed/i.test(t)).length);
  const baths = p.bathrooms ?? (isPg ? 0 : layoutRows(p.bathroomLayout).length);
  const units_ = unitTypes(p.type, p.rooms, p.areaSqft);
  const handover = p.handoverDate && p.handoverDate.getTime() > Date.now() ? monthYear(p.handoverDate) : undefined;
  return {
    id: p.id,
    name: p.name,
    type: TYPE[p.type] ?? "Apartment",
    city: p.city,
    state: p.state ?? undefined,
    locality: p.district ?? p.address,
    price: p.price ?? minRent,
    priceFrom: p.price == null && rents.size > 1,
    pricePerSqm: p.pricePerSqm ?? undefined,
    priceUnit: isPg ? "bed" : "month",
    listing: "rent",
    beds,
    baths,
    area: p.areaSqft ?? 0,
    plotSizeSqm: p.plotSizeSqm ?? undefined,
    parking: p.parkingSpaces ?? undefined,
    developer: p.developer ?? undefined,
    handover,
    hasTitleDeed: !!p.titleDeedNumber,
    hasVideo: !!(p.videoUrl || p.videoPath),
    units: Math.max(1, units),
    available,
    featured: p.featured,
    publishedAt: p.createdAt.toISOString(),
    hasPhotos: photos.length > 0,
    // detail page still expects a cover; the card checks hasPhotos and shows a placeholder instead
    cover: photos[0] ?? "/site/p1.jpg",
    gallery: photos.length ? photos : ["/site/p1.jpg"],
    summary: p.shortDescription ?? "",
    amenities: p.amenities,
    furnishing: FURNISH[p.furnishing ?? ""] ?? "",
    floor: p.floors ? `${p.floors}` : "",
    facing: FACE[p.facing ?? ""] ?? "",
    builtYear: p.yearBuilt ?? 0,
    // PG / building: the room categories or flat types; apartment: its amenities
    tags: (isPg || p.type === "BUILDING" ? units_.map((u) => u.name) : p.amenities).slice(0, 3),
    highlights: highlights(p, st, beds, baths),
    manager: { name: who.title, role: who.subtitle, initials: who.title.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(), responds: "" },
    unitTypes: [],
    nearby: [],
    pos: spot(p.id),
  } satisfies Property;
}

export type ListingQuery = {
  q: string; type: string; sort: string; beds: number; baths: number; minArea: number; maxPrice: number;
  furnishing: string; state: string; city: string; amen: string[]; avail: boolean; featured: boolean; page: number;
};

type SP = Record<string, string | string[] | undefined>;

export function parseListingQuery(sp: SP): ListingQuery {
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ""; };
  const num = (k: string, max: number) => { const n = Number(one(k)); return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : 0; };
  const type = one("type");
  const furnishing = one("furnishing");
  const sort = one("sort");
  return {
    q: one("q").trim().slice(0, 80),
    type: (TYPE_FILTERS as readonly string[]).includes(type) ? type : "All",
    sort: ["newest", "price-asc", "price-desc"].includes(sort) ? sort : "featured",
    beds: num("beds", 4),
    baths: num("baths", 3),
    minArea: num("minArea", 10000),
    maxPrice: num("maxPrice", 10_000_000),
    furnishing: (FURNISHING_FILTERS as readonly string[]).includes(furnishing) ? furnishing : "any",
    state: one("state").trim().slice(0, 60) || "All",
    featured: one("featured") === "true",
    city: one("city").slice(0, 60) || "All",
    amen: one("amen").split(",").filter((a) => (AMENITY_FILTERS as readonly string[]).includes(a)),
    avail: one("avail") === "true",
    page: Math.max(1, num("page", 10000)),
  };
}

function atLeast(field: "bedrooms" | "bathrooms" | "areaSqft", n: number): Prisma.PropertyWhereInput {
  const on = (v: { gte: number } | null): Prisma.PropertyWhereInput => (field === "bedrooms" ? { bedrooms: v } : field === "bathrooms" ? { bathrooms: v } : { areaSqft: v });
  return n <= 1 && field !== "areaSqft" ? { OR: [on({ gte: n }), on(null)] } : on({ gte: n });
}

function buildWhere(f: ListingQuery): Prisma.PropertyWhereInput {
  const and: Prisma.PropertyWhereInput[] = [];
  if (f.type !== "All") and.push({ type: { in: DB_TYPES[f.type] } });
  if (f.state !== "All") and.push({ state: f.state });
  if (f.city !== "All") and.push({ city: f.city });
  if (f.beds > 0) and.push(atLeast("bedrooms", f.beds));
  if (f.baths > 0) and.push(atLeast("bathrooms", f.baths));
  if (f.minArea > 0) and.push(atLeast("areaSqft", f.minArea));
  if (f.furnishing !== "any") {
    const v = FURNISH_DB[f.furnishing];
    and.push(v === "UNFURNISHED" ? { OR: [{ furnishing: v }, { furnishing: null }] } : { furnishing: v });
  }
  // Rent: the property's own rent, or (PG) its cheapest room
  if (f.maxPrice > 0) and.push({ OR: [{ price: { lte: f.maxPrice } }, { price: null, rooms: { some: { isActive: true, rent: { lte: f.maxPrice } } } }] });
  if (f.amen.length) and.push({ amenities: { hasEvery: f.amen } });
  if (f.avail) and.push({ rooms: { some: { isActive: true, allocations: { none: { status: "ACTIVE" } } } } });
  if (f.featured) and.push({ featured: true });
  if (f.q) {
    const c = { contains: f.q, mode: "insensitive" } as const;
    and.push({ OR: [{ name: c }, { city: c }, { district: c }, { state: c }, { developer: c }, { address: c }] });
  }
  return { ...LIVE, AND: and };
}

function buildOrder(sort: string): Prisma.PropertyOrderByWithRelationInput[] {
  const tail = [{ createdAt: "desc" as const }, { id: "asc" as const }]; // id keeps page order stable
  if (sort === "newest") return tail;
  if (sort === "price-asc") return [{ price: { sort: "asc", nulls: "last" } }, ...tail];
  if (sort === "price-desc") return [{ price: { sort: "desc", nulls: "last" } }, ...tail];
  return [{ featured: "desc" }, ...tail];
}

export async function getLiveProperties(f: ListingQuery) {
  const where = buildWhere(f);
  const orderBy = buildOrder(f.sort);
  const fetchPage = (page: number) => prisma.property.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: LIST_SELECT });

  const [total, first] = await Promise.all([prisma.property.count({ where }), fetchPage(f.page)]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(f.page, pages);
  const rows = page === f.page ? first : await fetchPage(page);
  return { items: rows.map(toCard), total, page, pages };
}

export const getCities = unstable_cache(
  async (state?: string) => {
    const where = state ? { ...LIVE, state } : LIVE;
    return (await prisma.property.findMany({ where, distinct: ["city"], select: { city: true }, orderBy: { city: "asc" } })).map((r) => r.city);
  },
  ["live-cities"],
  { revalidate: 300 },
);

export const getStates = unstable_cache(
  async () => (await prisma.property.findMany({ where: LIVE, distinct: ["state"], select: { state: true }, orderBy: { state: "asc" } })).map((r) => r.state).filter((s): s is string => !!s),
  ["live-states"],
  { revalidate: 300 },
);

export async function getRecommended() {
  const rows = await prisma.property.findMany({ where: LIVE, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 4, select: LIST_SELECT });
  return rows.map(toCard);
}

// One card in the Gallery: a flat, a room, or (PG) a seater category
export type GalleryItem = { id: string; title: string; floor: number | null; images: string[] };

export type PropertyDetail = Property & {
  roomGallery: GalleryItem[];
  address: string;
  description: string;
  features: string[];
  extraCharges: { name: string; charge: number }[];
  serviceCharge: number;
  mapHref: string | null;
  mapEmbed: string; // Google Maps iframe address
  videoSrc?: string; // uploaded video file
  videoUrl?: string; // pasted link (YouTube, Vimeo or a direct file)
};

const sqft = (sqm: number | null) => (sqm ? Math.round(sqm * 10.764) : 0);

function unitTypes(type: string, all: RoomRow[], fallbackArea?: number | null): Property["unitTypes"] {
  const groups = new Map<string, { name: string; areas: number[]; rents: number[]; available: number }>();
  for (const r of all.filter((x) => x.isActive)) {
    const name = type === "PG" ? catName(r) : type === "BUILDING" ? (r.bedrooms ? `${r.bedrooms} BHK` : "Flat") : all.length > 1 ? r.label : "Entire property";
    const g = groups.get(name) ?? { name, areas: [], rents: [], available: 0 };
    g.available += type === "PG" ? Math.max(0, r.capacity - living(r)) : flatOpen(r, living(r)) ? 1 : 0;
    if (r.rent > 0) g.rents.push(r.rent);
    if (r.sizeSqm) g.areas.push(sqft(r.sizeSqm));
    else if (fallbackArea) g.areas.push(fallbackArea);
    groups.set(name, g);
  }
  return [...groups.values()]
    .map((g) => ({ name: g.name, area: g.areas.length ? Math.round(g.areas.reduce((a, b) => a + b, 0) / g.areas.length) : 0, price: g.rents.length ? Math.min(...g.rents) : 0, available: g.available }))
    .sort((a, b) => a.price - b.price);
}

// Only rooms a visitor can still take: occupied, full or switched-off rooms are left out.
function roomGallery(p: DetailRow): GalleryItem[] {
  const url = (path: string) => `/api/uploads/${path}`;
  if (p.type === "PG") {
    const free = new Map<number, number>();
    for (const r of p.rooms) if (r.isActive) free.set(r.capacity, (free.get(r.capacity) ?? 0) + Math.max(0, r.capacity - living(r)));
    const byCap = new Map<number, string[]>();
    for (const m of p.categoryMedia) byCap.set(m.capacity, [...(byCap.get(m.capacity) ?? []), url(m.path)]);
    return [...byCap]
      .filter(([cap]) => (free.get(cap) ?? 0) > 0)
      .sort((a, b) => a[0] - b[0])
      .map(([cap, images]) => ({ id: `cat-${cap}`, title: `${cap} seater`, floor: null, images }));
  }
  const building = p.type === "BUILDING";
  return p.rooms
    .filter((r) => r.isActive && flatOpen(r, living(r)))
    .flatMap((r) => {
      const imgs = Array.isArray(r.images) ? (r.images as string[]) : [];
      return imgs.length ? [{ id: r.id, title: building ? `Flat ${r.label}` : r.label, floor: r.floor, images: imgs.map(url) }] : [];
    })
    .sort((a, b) => (a.floor ?? 0) - (b.floor ?? 0) || a.title.localeCompare(b.title, undefined, { numeric: true }));
}

function mapEmbed(p: DetailRow) {
  const q = p.latitude != null && p.longitude != null ? `${p.latitude},${p.longitude}` : [p.address, p.city, p.state].filter(Boolean).join(", ");
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`;
}

function toDetail(p: DetailRow): PropertyDetail {
  const card = toCard(p);
  const mgr = p.managers[0]?.manager.name.trim();
  const raw = Array.isArray(p.nearbyPlaces) ? p.nearbyPlaces : [];
  const nearby = raw.flatMap((r) => {
    const o = r as { name?: unknown; distanceKm?: unknown };
    const name = String(o.name ?? "").trim();
    const km = Number(o.distanceKm);
    return name ? [{ name, kind: "Nearby", distance: km > 0 ? `${km} km` : "" }] : [];
  });
  return {
    ...card,
    roomGallery: roomGallery(p),
    beds: p.bedrooms ?? 0,
    baths: p.bathrooms ?? 0,
    address: p.address,
    description: p.description ?? "",
    features: p.features,
    extraCharges: amenityCharges({ amenities: p.amenities, amenityCharges: p.amenityCharges }).list,
    serviceCharge: p.serviceCharge ?? 0,
    mapHref: p.mapUrl || (p.latitude != null && p.longitude != null ? `https://www.google.com/maps?q=${p.latitude},${p.longitude}` : null),
    unitTypes: unitTypes(p.type, p.rooms, p.areaSqft),
    nearby,
    mapEmbed: mapEmbed(p),
    manager: mgr ? { name: mgr, role: "Assigned property manager", initials: mgr.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(), responds: "" } : card.manager,
    videoSrc: p.videoPath ? `/api/uploads/${p.videoPath}` : undefined,
    videoUrl: p.videoUrl || undefined,
  };
}

// cache(): the page and its metadata both ask, the database is hit once.
export const getLiveProperty = cache(async (id: string): Promise<PropertyDetail | null> => {
  const row = await prisma.property.findFirst({ where: { id, ...LIVE }, select: DETAIL_SELECT });
  return row ? toDetail(row) : null;
});

export async function getSimilar(p: Property) {
  const rows = await prisma.property.findMany({
    where: { ...LIVE, id: { not: p.id }, OR: [{ type: { in: DB_TYPES[p.type] ?? [] } }, { city: p.city }] },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 3,
    select: LIST_SELECT,
  });
  return rows.map(toCard);
}

export type HomeTestimonial = { id: string; quote: string; name: string; role: string };
export type HomeData = {
  settings: HomeSettings;
  popular: Property[];
  types: { type: TypeKey; count: number }[];
  cities: string[];
  testimonials: { seekers: HomeTestimonial[]; owners: HomeTestimonial[] };
  stats: { properties: number; cities: number; owners: number };
};

export async function getHomeData(): Promise<HomeData> {
  const row = await prisma.siteSettings.findUnique({ where: { key: HOME_KEY } });
  const settings = normalizeHomeSettings(row?.value);
  const { popular: pop } = settings;

  const popularRows = async () => {
    if (pop.mode === "manual") {
      const found = pop.ids.length ? await prisma.property.findMany({ where: { ...LIVE, id: { in: pop.ids } }, select: LIST_SELECT }) : [];
      const byId = new Map(found.map((r) => [r.id, r]));
      return pop.ids.map((id) => byId.get(id)).filter((r): r is NonNullable<typeof r> => !!r).slice(0, pop.count);
    }
    const orderBy: Prisma.PropertyOrderByWithRelationInput[] =
      pop.mode === "views" ? [{ viewCount: "desc" }, { featured: "desc" }, { createdAt: "desc" }] : [{ createdAt: "desc" }];
    return prisma.property.findMany({ where: LIVE, orderBy, take: pop.count, select: LIST_SELECT });
  };

  const [rows, byType, byCity, owners, allCities, tests] = await Promise.all([
    settings.sections.popular ? popularRows() : Promise.resolve([]),
    prisma.property.groupBy({ by: ["type"], where: LIVE, _count: { _all: true } }),
    prisma.property.groupBy({ by: ["city"], where: LIVE, _count: { _all: true }, orderBy: { _count: { city: "desc" } }, take: 4 }),
    prisma.property.groupBy({ by: ["ownerId"], where: LIVE }),
    getCities(),
    prisma.testimonial.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], take: 12 }),
  ]);

  const counts = new Map<TypeKey, number>();
  let properties = 0;
  for (const r of byType) {
    const t = (TYPE[r.type] ?? "Apartment") as TypeKey; // flats are listed under Apartment
    counts.set(t, (counts.get(t) ?? 0) + r._count._all);
    properties += r._count._all;
  }
  const mapT = (t: (typeof tests)[number]): HomeTestimonial => ({ id: t.id, quote: t.quote, name: t.name, role: t.role ?? "" });
  return {
    settings,
    popular: rows.map(toCard),
    types: TYPE_KEYS.map((type) => ({ type, count: counts.get(type) ?? 0 })).filter((t) => t.count > 0 && settings.types[t.type].show),
    cities: settings.cities.mode === "manual" ? settings.cities.list : byCity.map((c) => c.city),
    testimonials: {
      seekers: tests.filter((t) => t.audience === "SEEKERS").slice(0, 3).map(mapT),
      owners: tests.filter((t) => t.audience === "OWNERS").slice(0, 3).map(mapT),
    },
    stats: { properties, cities: allCities.length, owners: owners.length },
  };
}
