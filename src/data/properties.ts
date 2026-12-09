
// Put the 5 photos in /public/site/ (hero.jpg, p1.jpg ... p4.jpg). Later these come from the database.
export const images = { hero: "/site/hero.jpg", p1: "/site/p1.jpg", p2: "/site/p2.jpg", p3: "/site/p3.jpg", p4: "/site/p4.jpg" };

export type PropertyType = "Apartment" | "PG" | "Villa" | "Building";

type BaseProperty = Omit<Property, keyof PropertyExtras>;

export interface PropertyExtras {
  furnishing: "Furnished" | "Semi-furnished" | "Unfurnished" | ""; // "" = owner did not say
  // deposit: number; // commented out: real deposit is per-allocation, not per-property
  floor: string;
  facing: string;
  builtYear: number;
  tags: string[];
  manager: { name: string; role: string; initials: string; responds: string };
  unitTypes: { name: string; area: number; price: number; available: number }[];
  nearby: { name: string; kind: string; distance: string }[];
  pos: { x: number; y: number };
}

export interface Property extends PropertyExtras {
  id: string;
  name: string;
  type: PropertyType;
  city: string;
  locality: string;
  price: number;
  priceUnit: "month" | "bed" | "total";
  listing: "rent" | "sale";
  beds: number;
  baths: number;
  area: number;
  units: number;
  available: number;
  featured: boolean;
  publishedAt: string;
  cover: string;
  gallery: string[];
  summary: string;
  amenities: string[];
  // Optional: only the database-backed listings fill these in
  state?: string;
  developer?: string;
  pricePerSqm?: number;      // rent per m², calculated when the property is saved
  plotSizeSqm?: number;
  handover?: string;         // e.g. "Mar 2027" — only when the date is still ahead
  hasTitleDeed?: boolean;    // the number itself is never sent to the browser
  hasVideo?: boolean;
  hasPhotos?: boolean;       // false = show a placeholder instead of the stock photo
  parking?: number;
  priceFrom?: boolean;       // price is the cheapest of several room / flat rents
  highlights?: { icon: "bed" | "bath" | "area" | "plot" | "floors" | "units" | "sharing" | "parking"; text: string }[];}

const all = [images.p1, images.p2, images.p3, images.p4, images.hero];

const base: BaseProperty[] = [
  { id: "verdant-heights", name: "Verdant Heights", type: "Building", city: "Bengaluru", locality: "Indiranagar", price: 42000, priceUnit: "month", listing: "rent", beds: 3, baths: 2, area: 1450, units: 64, available: 6, featured: true, publishedAt: "2026-10-12", cover: images.hero, gallery: all, summary: "A 22-storey residential tower with garden balconies on every floor, a rooftop gym and a 24×7 managed front desk. Ten minutes from the metro.", amenities: ["Rooftop gym", "Garden balconies", "Power backup", "24×7 security", "Covered parking", "Clubhouse"] },
  { id: "oakroom-residences", name: "Oakroom Residences", type: "Apartment", city: "Pune", locality: "Koregaon Park", price: 36000, priceUnit: "month", listing: "rent", beds: 2, baths: 2, area: 1120, units: 28, available: 3, featured: true, publishedAt: "2026-09-02", cover: images.p1, gallery: [images.p1, images.p4, images.hero, images.p3], summary: "Light-filled two-bedroom homes with oak floors, a quiet courtyard and fully fitted kitchens. Ready to move in.", amenities: ["Fitted kitchen", "Courtyard", "Lift", "Visitor parking", "Intercom"] },
  { id: "sage-commons", name: "Sage Commons PG", type: "PG", city: "Bengaluru", locality: "HSR Layout", price: 14500, priceUnit: "bed", listing: "rent", beds: 1, baths: 1, area: 220, units: 120, available: 18, featured: true, publishedAt: "2026-11-01", cover: images.p2, gallery: [images.p2, images.p4, images.p1], summary: "Co-living with meals, housekeeping and Wi-Fi included. Single and twin-share rooms around a tree-lined courtyard.", amenities: ["3 meals daily", "Housekeeping", "High-speed Wi-Fi", "Laundry", "Study hall", "Gym"] },
  { id: "olive-court-villa", name: "Olive Court Villa", type: "Villa", city: "Goa", locality: "Assagao", price: 185000, priceUnit: "month", listing: "rent", beds: 4, baths: 5, area: 4200, units: 1, available: 1, featured: false, publishedAt: "2026-08-20", cover: images.p3, gallery: [images.p3, images.p1, images.hero], summary: "A private four-bedroom villa with a lap pool, olive garden and staff quarters. Furnished, with a caretaker on site.", amenities: ["Private pool", "Garden", "Caretaker", "Staff quarters", "Solar power"] },
  { id: "skyline-terrace", name: "Skyline Terrace", type: "Apartment", city: "Mumbai", locality: "Powai", price: 58000, priceUnit: "month", listing: "rent", beds: 2, baths: 2, area: 980, units: 40, available: 2, featured: false, publishedAt: "2026-07-15", cover: images.p4, gallery: [images.p4, images.p1, images.p2], summary: "Lake-facing apartments with a rooftop lounge, co-working floor and gym. Walk to the tech park.", amenities: ["Rooftop lounge", "Co-working", "Gym", "Lake view", "EV charging"] },
  { id: "meadow-house", name: "Meadow House PG", type: "PG", city: "Hyderabad", locality: "Gachibowli", price: 12000, priceUnit: "bed", listing: "rent", beds: 1, baths: 1, area: 180, units: 80, available: 11, featured: false, publishedAt: "2026-10-28", cover: images.p2, gallery: [images.p2, images.p1], summary: "Women-only co-living close to the financial district with meals, biometric entry and a quiet library.", amenities: ["Meals", "Biometric entry", "Library", "Wi-Fi", "AC rooms"] },
  { id: "linden-row", name: "Linden Row Homes", type: "Apartment", city: "Bengaluru", locality: "Whitefield", price: 14500000, priceUnit: "total", listing: "sale", beds: 3, baths: 3, area: 1680, units: 12, available: 4, featured: true, publishedAt: "2026-11-18", cover: images.p1, gallery: [images.p1, images.hero, images.p4], summary: "Ready-to-move three-bedroom homes in a gated community with a clubhouse, jogging track and landscaped gardens.", amenities: ["Clubhouse", "Jogging track", "Gated security", "Covered parking", "Kids' play area"] },
  { id: "palm-grove-villa", name: "Palm Grove Villa", type: "Villa", city: "Goa", locality: "Siolim", price: 42000000, priceUnit: "total", listing: "sale", beds: 4, baths: 4, area: 3900, units: 1, available: 1, featured: false, publishedAt: "2026-10-05", cover: images.p3, gallery: [images.p3, images.p1], summary: "A freehold four-bedroom villa with a private pool and mature palm garden, minutes from the river.", amenities: ["Private pool", "Garden", "Solar power", "Staff room"] },
];

const managers = [
  { name: "Aisha Khan", role: "Property manager", initials: "AK", responds: "~2 hrs" },
  { name: "Vikram Rao", role: "Property admin", initials: "VR", responds: "~4 hrs" },
  { name: "Sneha Iyer", role: "Property manager", initials: "SI", responds: "~1 hr" },
];
const tagSets = [["Metro nearby", "Pet friendly", "New"], ["Ready to move", "Family"], ["Meals included", "Wi-Fi", "Women & men"], ["Private pool", "Luxury"], ["Lake view", "Co-working"], ["Women only", "Meals included"], ["RERA", "Gated"], ["Freehold", "Pool"]];

export const properties: Property[] = base.map((b, i) => {
  const sale = b.listing === "sale";
  const unitPrice = (f: number) => Math.round((b.price * f) / 100) * 100;
  return {
    ...b,
    furnishing: b.type === "PG" || b.type === "Villa" ? "Furnished" : i % 2 ? "Semi-furnished" : "Unfurnished",
    // deposit: sale ? 0 : b.price * (b.type === "PG" ? 1 : 3), // commented out: real deposit is per-allocation
    floor: b.type === "Villa" ? "G + 1" : b.type === "PG" ? "1st – 4th" : `${4 + i * 2} of 22`,
    facing: ["East", "North-east", "North", "West", "East", "South", "North", "East"][i] ?? "East",
    builtYear: 2018 + (i % 7),
    tags: tagSets[i] ?? [],
    manager: managers[i % managers.length] ?? managers[0]!,
    unitTypes: b.type === "PG"
      ? [{ name: "Single room", area: 160, price: unitPrice(1.25), available: 6 }, { name: "Twin share", area: 220, price: b.price, available: 8 }, { name: "Triple share", area: 280, price: unitPrice(0.8), available: 4 }]
      : b.type === "Villa"
        ? [{ name: `${b.beds} BHK villa`, area: b.area, price: b.price, available: 1 }]
        : [{ name: `${Math.max(1, b.beds - 1)} BHK`, area: Math.round(b.area * 0.72), price: unitPrice(0.75), available: 2 }, { name: `${b.beds} BHK`, area: b.area, price: b.price, available: b.available }, { name: `${b.beds + 1} BHK`, area: Math.round(b.area * 1.3), price: unitPrice(1.35), available: 1 }],
    nearby: [
      { name: "Metro station", kind: "Transit", distance: `${(0.4 + i * 0.3).toFixed(1)} km` },
      { name: "City hospital", kind: "Health", distance: `${(1.2 + i * 0.2).toFixed(1)} km` },
      { name: "International school", kind: "Education", distance: `${(0.8 + i * 0.25).toFixed(1)} km` },
      { name: "Supermarket", kind: "Daily needs", distance: `${(0.2 + i * 0.1).toFixed(1)} km` },
      { name: "Tech park", kind: "Work", distance: `${(2 + i * 0.5).toFixed(1)} km` },
    ],
    pos: { x: [28, 62, 40, 78, 18, 55, 70, 85][i] ?? 50, y: [35, 22, 62, 70, 75, 48, 40, 18][i] ?? 50 },
  };
});

export const getProperty = (id: string) => properties.find((p) => p.id === id);

export const formatPrice = (p: Property) =>
  p.listing === "sale"
    ? `₹${(p.price / 10000000).toFixed(2)} Cr`
    : `${p.priceFrom ? "From " : ""}₹${p.price.toLocaleString("en-IN")}/${p.priceUnit === "bed" ? "bed" : "mo"}`;

export const faqs = [
  { q: "How do I book a viewing?", a: "Open any listing and choose Enquire. Our team calls you within one working day to set up a visit that suits you." },
  { q: "Is there a brokerage fee?", a: "No. All listings are managed directly by the property owners and their managers, so you pay no brokerage." },
  { q: "How do I pay rent and bills after moving in?", a: "Every tenant gets a personal portal to pay rent, electricity and water bills, and to see the full payment history." },
  { q: "How are maintenance issues handled?", a: "Raise an issue from your tenant portal. The property manager is notified instantly and you can track its status until it is closed." },
  { q: "Can I book shared amenities like the gym or hall?", a: "Yes. Where a property offers them, tenants can reserve halls, gyms and other common areas from the portal calendar." },
  { q: "What documents do I need?", a: "A government ID, proof of employment or study, and a recent photograph. You can upload them securely once your application starts." },
];
