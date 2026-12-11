"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  BedDouble, Bath, Maximize, MapPin, Building2, CalendarDays, Heart, Share2, Sofa, Compass, Layers, Hammer,
  ShieldCheck, MessageSquare, Images, Clock, Copy, Check, ChevronLeft, ChevronRight, X, Video, Car, Ruler, UserRound, CalendarClock, FileCheck2, ExternalLink,
} from "lucide-react";
import { formatPrice, type Property } from "@/data/properties";
import type { PropertyDetail } from "@/lib/public-properties";
import { PropertyCard } from "@/components/site/PropertyCard";
import { Reveal } from "@/components/site/Reveal";
import { FacilitiesSection, PropertyFaq } from "@/components/property/Facilities";
import { RoomGallery } from "@/components/property/RoomGallery";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const tabs = [["overview", "Overview"], ["units", "Units & pricing"], ["gallery", "Gallery"], ["amenities", "Facilities"], ["location", "Location"]] as const;

const cell = (i: number, n: number) => {
  if (i === 0) return n === 1 ? "col-span-4 row-span-2" : "col-span-4 row-span-2 md:col-span-2";
  const base = "hidden md:block";
  if (n === 2) return `${base} md:col-span-2 md:row-span-2`;
  if (n === 3) return `${base} md:col-span-2`;
  if (n === 4 && i === 1) return `${base} md:col-span-2`;
  return base;
};

export function PropertyPage({ p, similar }: { p: PropertyDetail; similar: Property[] }) {
  const [saved, setSaved] = useState(false);
  const g = p.gallery.slice(0, 5);
  const saveRef = useRef<HTMLButtonElement>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const toggleSave = () => {
    const next = !saved;
    setSaved(next);
    if (saveRef.current) gsap.fromTo(saveRef.current, { scale: 0.85 }, { scale: 1, duration: 0.35, ease: "back.out(3)" });
    toast.success(next ? "Property added to your favourites" : "Removed from your favourites", { duration: 2000 });
  };

  const hasUnits = p.unitTypes.length > 0;
  const unitWord = p.type === "PG" ? "beds" : "units";

  // Only facts the owner has filled in, and only the ones that make sense for this kind of property.
  const isPg = p.type === "PG";
  const isBuilding = p.type === "Building";
  const stats = ([
    ...(isPg ? [[BedDouble, p.units ? `${p.units}` : "", "Total beds"]] : []),
    ...(isBuilding ? [[Building2, p.units ? `${p.units}` : "", "Flats"]] : []),
    ...(!isPg && !isBuilding ? [[BedDouble, p.beds ? `${p.beds}` : "", "Bedrooms"], [Bath, p.baths ? `${p.baths}` : "", "Bathrooms"]] : []),
    [Maximize, p.area ? `${p.area} ft²` : "", isBuilding ? "Built-up area" : "Area"],
    ...(isBuilding ? [[Ruler, p.plotSizeSqm ? `${p.plotSizeSqm} m²` : "", "Plot size"]] : []),
    [Building2, isBuilding || isPg ? `${p.available}/${p.units}` : p.available > 0 ? "Yes" : "No", isPg ? "Beds free" : isBuilding ? "Units free" : "Available"],
    [Sofa, p.furnishing, "Furnishing"],
    [Layers, p.floor, "Floors"],
    [Car, p.parking ? `${p.parking}` : "", "Parking"],
    [Compass, p.facing, "Facing"],
    [Hammer, p.builtYear ? `${p.builtYear}` : "", "Built"],
    [CalendarClock, p.handover ?? "", "Handover"],
  ] as unknown as [typeof Sofa, string, string][]).filter(([, v]) => v);

  // Tiles wrap and the last row stretches, so no empty cell is left at any screen width.
  const cols = stats.length <= 4 ? Math.max(1, stats.length) : stats.length <= 6 ? 3 : 4;
  const smBasis = ({ 1: "sm:basis-full", 2: "sm:basis-[calc(50%-0.375rem)]", 3: "sm:basis-[calc(33.333%-0.5rem)]", 4: "sm:basis-[calc(25%-0.5625rem)]" } as Record<number, string>)[cols];
  const tileBasis = `${stats.length === 1 ? "basis-full" : "basis-[calc(50%-0.375rem)]"} ${smBasis}`;
  const [videoOpen, setVideoOpen] = useState(false);
  const hasVideo = !!(p.videoSrc || p.videoUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-6">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>/<Link href="/properties" className="hover:text-foreground">Properties</Link>/<span className="truncate text-foreground">{p.name}</span>
      </nav>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-mint px-3 py-1 font-medium text-primary">For rent · {p.type}</span>
            {/* {p.tags.map((t) => <span key={t} className="rounded-full bg-secondary px-3 py-1 font-medium">{t}</span>)} */}
          </div>
          <h1 className="mt-3 text-4xl font-bold md:text-6xl">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{p.locality}, {p.city}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setShareOpen(true)} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium transition-colors hover:bg-mint"><Share2 className="h-4 w-4" />Share</button>
          <button ref={saveRef} type="button" onClick={toggleSave} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium"><Heart className={`h-4 w-4 ${saved ? "fill-primary text-primary" : ""}`} />{saved ? "Saved" : "Save"}</button>
        </div>
      </div>

      {/* Bento gallery: only the first 5 photos load here, the rest load when the viewer opens */}
      <section className="relative mt-6 grid h-[300px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-[2rem] md:h-[480px]">
        {g.map((src, i) => (
          <button key={src} type="button" aria-label={`Open photo ${i + 1}`} onClick={() => setViewer(i)} className={`group relative h-full w-full cursor-pointer overflow-hidden ${cell(i, g.length)}`}>
            <img src={src} alt={`${p.name} photo ${i + 1}`} loading={i ? "lazy" : "eager"} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            <span aria-hidden className="absolute inset-0 bg-foreground/0 transition-colors duration-300 group-hover:bg-foreground/20" />
          </button>
        ))}
        <div className="absolute bottom-4 right-4 flex gap-2">
          {hasVideo && <button type="button" onClick={() => setVideoOpen(true)} className="flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5"><Video className="h-4 w-4" />Watch video</button>}
          <button type="button" onClick={() => setViewer(0)} className="flex cursor-pointer items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium shadow-soft transition-transform hover:-translate-y-0.5"><Images className="h-4 w-4" />{p.gallery.length} {p.gallery.length === 1 ? "photo" : "photos"}</button>
        </div>
      </section>

      {hasVideo && <VideoDialog open={videoOpen} onOpenChange={setVideoOpen} name={p.name} src={p.videoSrc} url={p.videoUrl} />}

      <ImageViewer images={p.gallery} name={p.name} index={viewer} onIndex={setViewer} />
      <ShareDialog open={shareOpen} onOpenChange={setShareOpen} name={p.name} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="min-w-0 space-y-14">
          <SubNav items={tabs.filter(([id]) => id !== "gallery" || p.roomGallery.length > 0)} />
          <section id="overview" className="-mt-6 scroll-mt-44">
            {stats.length > 0 && (
              <Reveal className="flex flex-wrap gap-3">
                {stats.map(([I, v, l]) => (
                  <div key={l} className={`flex grow items-center gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-border ${tileBasis}`}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mint"><I className="h-4 w-4 text-primary" /></span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold leading-tight">{v}</p>
                      <p className="text-xs text-muted-foreground">{l}</p>
                    </div>
                  </div>
                ))}
              </Reveal>
            )}
            {p.developer && (
              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <UserRound className="h-4 w-4 shrink-0 text-primary" />
                Developed by <span className="font-medium text-foreground">{p.developer}</span>
              </p>
            )}
            <h2 className="mt-10 text-2xl font-bold">About this property</h2>
            {(p.description || p.summary) && <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{p.description || p.summary}</p>}
            <p className="mt-3 leading-relaxed text-muted-foreground">Managed end to end by Urban — repairs, rent and resident notices all run through the tenant portal, so you always know what's happening in your home.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[[ShieldCheck, "Verified listing", "Reviewed by our team"], [Clock, "Availability", p.available > 0 ? (p.type === "Apartment" ? "Available now" : `${p.available} ${unitWord} free now`) : "Currently full"], [MessageSquare, "Managed", "Rent & repairs via tenant portal"]].map(([I, t, d]) => {
                const Icon = I as typeof Clock;
                return <div key={t as string} className="flex items-center gap-3 rounded-2xl bg-mint p-4"><Icon className="h-5 w-5 shrink-0 text-primary" /><div><p className="text-sm font-semibold">{t as string}</p><p className="text-xs text-muted-foreground">{d as string}</p></div></div>;
              })}
            </div>
          </section>

          <section id="units" className="scroll-mt-44">
            <h2 className="text-2xl font-bold">Units & pricing</h2>
            {hasUnits ? (
              <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <tr><th className="p-4">Type</th><th className="p-4">Area</th><th className="hidden p-4 md:table-cell">Per ft²</th><th className="p-4">Rent</th><th className="p-4 text-right">Available</th></tr>
                  </thead>
                  <tbody>
                    {p.unitTypes.map((u) => (
                      <tr key={u.name} className="border-t bg-card">
                        <td className="p-4 font-medium">{u.name}</td>
                        <td className="p-4 text-muted-foreground">{u.area ? `${u.area} ft²` : "—"}</td>
                        <td className="hidden p-4 text-muted-foreground md:table-cell">{u.area && u.price ? inr(Math.round(u.price / u.area)) : "—"}</td>
                        <td className="p-4 font-semibold text-primary">{u.price ? <>{inr(u.price)}<span className="text-xs font-normal text-muted-foreground">/{p.priceUnit === "bed" ? "bed" : "mo"}</span></> : "—"}</td>
                        <td className="p-4 text-right"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${u.available ? "bg-mint text-primary" : "bg-secondary text-muted-foreground"}`}>{p.type === "PG" || p.type === "Building" ? (u.available ? `${u.available} left` : "Full") : (u.available ? "Yes" : "No")}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 rounded-3xl bg-secondary p-6 text-sm text-muted-foreground">Unit details will be added soon. Send an enquiry to ask about availability.</p>
            )}
            <CostBreakdown p={p} />
          </section>

          {p.roomGallery.length > 0 && (
            <section id="gallery" className="scroll-mt-44">
              <RoomGallery items={p.roomGallery} name={p.name} isPg={isPg} />
            </section>
          )}

          <section id="amenities" className="scroll-mt-44">
            <FacilitiesSection p={p} />
          </section>

          <section id="location" className="scroll-mt-44">
            <h2 className="text-2xl font-bold">Location</h2>
            <p className="mt-2 text-sm text-muted-foreground">{p.address}, {p.city}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-5">
              <div className={`relative h-72 overflow-hidden rounded-3xl bg-secondary md:h-96 ${p.nearby.length ? "md:col-span-3" : "md:col-span-5"}`}>
                <iframe src={p.mapEmbed} title={`Map of ${p.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="h-full w-full border-0" />
                {p.mapHref && <a href={p.mapHref} target="_blank" rel="noopener noreferrer" className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium shadow-soft transition-transform hover:-translate-y-0.5"><MapPin className="h-3.5 w-3.5" />Open in Google Maps</a>}
              </div>
              {p.nearby.length > 0 && (
                <ul className="space-y-2 md:col-span-2">
                  {p.nearby.map((n) => (
                    <li key={n.name} className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream"><MapPin className="h-4 w-4 text-primary" /></span>
                      <p className="min-w-0 flex-1 truncate text-sm font-medium">{n.name}</p>
                      {n.distance && <span className="text-sm font-semibold">{n.distance}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
          <section><PropertyFaq /></section>
        </div>

        <Sidebar p={p} />
      </div>

      {similar.length > 0 && (
        <section className="mt-24">
          <h2 className="text-3xl font-bold">Similar properties</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{similar.map((s) => <PropertyCard key={s.id} p={s} />)}</div>
        </section>
      )}
    </div>
  );
}

function CostBreakdown({ p }: { p: PropertyDetail }) {
  if (!p.price) return null;
  const extra = p.extraCharges.reduce((s, c) => s + c.charge, 0);
  const rows: [string, number][] = [[p.priceUnit === "bed" || p.unitTypes.length > 1 ? "Rent (starting from)" : "Monthly rent", p.price]];
  if (p.serviceCharge > 0) rows.push(["Service charge", p.serviceCharge]);
  if (extra > 0) rows.push(["Paid amenities", extra]);
  return (
    <div className="mt-6 rounded-3xl bg-cream p-6">
      <p className="font-semibold">Monthly cost</p>
      {rows.map(([l, v]) => <div key={l} className="mt-3 flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span>{inr(v)}</span></div>)}
      <div className="mt-4 flex justify-between border-t pt-4 font-semibold"><span>Total per {p.priceUnit === "bed" ? "bed" : "month"}</span><span className="text-primary">{inr(rows.reduce((s, [, v]) => s + v, 0))}</span></div>
    </div>
  );
}

function Sidebar({ p }: { p: PropertyDetail }) {
  // day = the chosen date as YYYY-MM-DD, label = what the button shows (e.g. "Mon 14")
  const [days, setDays] = useState<{ label: string; iso: string }[]>([]);
  const [day, setDay] = useState("");
  const [unit, setUnit] = useState(p.unitTypes[0]?.name ?? "");
  // The days come from the visitor's own clock after the page loads, so server and browser never disagree.
  useEffect(() => {
    const list = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i + 1);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      return { label: `${d.toLocaleDateString("en-US", { weekday: "short" })} ${d.getDate()}`, iso };
    });
    setDays(list);
    setDay(list[0]?.iso ?? "");
  }, []);
  const qs = new URLSearchParams({ ...(unit ? { unit } : {}), ...(day ? { date: day } : {}) }).toString();
  const schedule = `/properties/${p.id}/schedule${qs ? `?${qs}` : ""}`;
  const inquire = `/properties/${p.id}/inquire`;
  const tiles = [
    ...(p.unitTypes.length ? [[p.type === "Building" || p.type === "PG" ? `${p.available}/${p.units}` : p.available > 0 ? "Yes" : "No", p.type === "PG" ? "beds free" : p.type === "Building" ? "units free" : "Available", "bg-blush"]] : []),
    [new Date(p.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }), "listed on", "bg-cream"],
  ];
  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div data-testid="property-sidebar" className="space-y-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain lg:pb-2 lg:pr-1 [scrollbar-width:thin]">
        <div className="rounded-3xl bg-card p-6 shadow-soft ring-1 ring-border">
          <p className="text-sm text-muted-foreground">Starting from</p>
          <p className="font-display text-4xl font-bold text-primary">{p.price > 0 ? formatPrice(p) : "On request"}</p>
          {p.unitTypes.length > 0 && (
            <label className="mt-5 block text-xs font-medium uppercase tracking-widest text-muted-foreground">Unit
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className="mt-2 w-full rounded-xl bg-secondary px-3 py-2.5 text-sm normal-case tracking-normal text-foreground">
                {p.unitTypes.map((u) => <option key={u.name}>{u.name}</option>)}
              </select>
            </label>
          )}
          <p className="mt-5 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" />Pick a viewing day</p>
          <div className="mt-2 grid min-h-[5.5rem] grid-cols-3 content-start gap-2">
            {days.map((d) => <button key={d.iso} type="button" onClick={() => setDay(d.iso)} className={`rounded-xl py-2 text-center text-xs font-medium ${day === d.iso ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{d.label}</button>)}
          </div>
          <Link href={schedule} className="mt-5 block rounded-full bg-primary px-6 py-3 text-center text-sm font-medium text-primary-foreground">Schedule viewing</Link>
          <Link href={inquire} className="mt-2 block rounded-full bg-secondary px-6 py-3 text-center text-sm font-medium">Send enquiry</Link>
          <p className="mt-4 text-center text-xs text-muted-foreground">No brokerage · Free cancellation</p>
        </div>
        <div className="flex items-center gap-3 rounded-3xl bg-mint p-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-card font-display font-semibold">{p.manager.initials}</span>
          <div className="min-w-0 flex-1"><p className="truncate font-semibold">{p.manager.name}</p><p className="text-xs text-muted-foreground">{p.manager.role}</p></div>
        </div>
        <div className={`grid gap-3 text-center ${tiles.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {tiles.map(([v, l, bg]) => <div key={l} className={`rounded-2xl p-4 ${bg}`}><p className="font-display text-xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>)}
        </div>
      </div>
    </aside>
  );
}

function SubNav({ items }: { items: readonly (readonly [string, string])[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const [active, setActive] = useState<string>("overview");
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (el) setStuck(window.scrollY > 12 && el.getBoundingClientRect().top <= 97);
      let cur = "overview";
      for (const [id] of items) {
        const s = document.getElementById(id);
        if (s && s.getBoundingClientRect().top <= 200) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);
  const go = (e: React.MouseEvent, id: string) => {
    const s = document.getElementById(id);
    if (!s) return;
    e.preventDefault();
    gsap.registerPlugin(ScrollToPlugin);
    // GSAP drives the glide so it stays smooth even where the browser's native smooth scrolling is off.
    gsap.to(window, { duration: 0.9, ease: "power3.inOut", scrollTo: { y: s, offsetY: 170, autoKill: true } });
    // No hash update: the router reacts to hash changes by jumping straight to the section.
  };
  return (
    <div
      ref={ref}
      data-testid="property-subnav"
      data-stuck={stuck}
      className={`sticky top-24 z-30 mx-auto flex w-fit max-w-full justify-center gap-1 overflow-x-auto rounded-2xl border bg-card p-1.5 transition-all duration-500 ease-out ${stuck ? "-translate-y-[3px] border-border shadow-[0_12px_32px_-10px_oklch(0.17_0.01_160/0.28),0_2px_8px_-2px_oklch(0.17_0.01_160/0.12)]" : "translate-y-0 border-transparent bg-secondary shadow-none"}`}
    >
      {items.map(([id, l]) => (
        <a key={id} href={`#${id}`} onClick={(e) => go(e, id)} className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${active === id ? "bg-primary text-primary-foreground" : "hover:bg-mint"}`}>{l}</a>
      ))}
    </div>
  );
}

// YouTube / Vimeo links play inside the page; a direct .mp4 / .webm link plays in a normal player; anything else opens in a new tab.
function videoEmbed(url: string): { kind: "iframe" | "file" | "link"; src: string } {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0] ?? "";
    else if (host.endsWith("youtube.com")) id = u.searchParams.get("v") || (/^\/(shorts|embed|live)\/([\w-]+)/.exec(u.pathname)?.[2] ?? "");
    if (id) return { kind: "iframe", src: `https://www.youtube.com/embed/${id}?rel=0` };
    const vimeo = host.endsWith("vimeo.com") ? /\/(\d+)/.exec(u.pathname)?.[1] : "";
    if (vimeo) return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo}` };
    if (/\.(mp4|webm|ogg)$/i.test(u.pathname)) return { kind: "file", src: url };
  } catch { /* fall through */ }
  return { kind: "link", src: url };
}

function VideoDialog({ open, onOpenChange, name, src, url }: { open: boolean; onOpenChange: (o: boolean) => void; name: string; src?: string; url?: string }) {
  const embed = src ? { kind: "file" as const, src } : url ? videoEmbed(url) : null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-4xl gap-3 overflow-hidden rounded-3xl p-4 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle>Video tour</DialogTitle>
          <DialogDescription>{name}</DialogDescription>
        </DialogHeader>
        {/* The player only exists while the dialog is open, so closing it stops playback. */}
        {embed?.kind === "file" && <video controls autoPlay playsInline preload="metadata" src={embed.src} className="aspect-video w-full rounded-2xl bg-black" />}
        {embed?.kind === "iframe" && <iframe src={embed.src} title={`${name} video`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="aspect-video w-full rounded-2xl bg-black" />}
        {embed?.kind === "link" && (
          <a href={embed.src} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-secondary p-10 text-sm font-medium hover:bg-mint"><ExternalLink className="h-4 w-4" />Open the video in a new tab</a>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ShareDialog({ open, onOpenChange, name }: { open: boolean; onOpenChange: (o: boolean) => void; name: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (open) { setUrl(window.location.href.split("#")[0] ?? ""); setCopied(false); }
  }, [open]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
    setCopied(true);
    toast.success("Link copied", { duration: 2000 });
  };
  const text = encodeURIComponent(`Check out ${name} on Urban Real Estate`);
  const u = encodeURIComponent(url);
  const apps = [
    ["WhatsApp", `https://wa.me/?text=${text}%20${u}`],
    ["X", `https://twitter.com/intent/tweet?text=${text}&url=${u}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ["Email", `mailto:?subject=${text}&body=${u}`],
  ] as const;
  const canNative = typeof navigator !== "undefined" && "share" in navigator;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] overflow-hidden rounded-3xl sm:max-w-md [&>*]:min-w-0">
        <DialogHeader>
          <DialogTitle>Share this property</DialogTitle>
          <DialogDescription>Send {name} to friends or family.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 rounded-2xl bg-secondary p-1.5 pl-4">
          <span className="min-w-0 flex-1 truncate text-sm" title={url}>{url}</span>
          <button type="button" onClick={copy} className="flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-medium text-primary-foreground">
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Share to</p>
        <div className="flex flex-wrap gap-2">
          {apps.map(([l, href]) => (
            <a key={l} href={href} target="_blank" rel="noopener noreferrer" className="rounded-full bg-mint px-4 py-2 text-center text-xs font-medium transition-transform hover:-translate-y-0.5">{l}</a>
          ))}
        </div>
        {canNative && (
          <button type="button" onClick={() => navigator.share({ title: name, url }).catch(() => {})} className="rounded-full bg-secondary px-4 py-2.5 text-sm font-medium hover:bg-mint">More apps…</button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ImageViewer({ images, name, index, onIndex }: { images: string[]; name: string; index: number | null; onIndex: (i: number | null) => void }) {
  const n = images.length;
  const i = index ?? 0;
  const go = (d: number) => onIndex((i + d + n) % n);
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = stripRef.current?.children[i] as HTMLElement | undefined;
    t?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [i]);
  return (
    <Dialog open={index !== null} onOpenChange={(o) => !o && onIndex(null)}>
      <DialogContent
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        className="flex h-[min(calc(100dvh-2rem),720px)] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl flex-col gap-3 overflow-hidden rounded-3xl p-4 sm:p-6 [&>button:last-child]:hidden"
      >
        <div className="flex shrink-0 items-center justify-between gap-3">
          <DialogHeader className="text-left">
            <DialogTitle>Images</DialogTitle>
            <DialogDescription>{name} · {i + 1} of {n}</DialogDescription>
          </DialogHeader>
          <button type="button" aria-label="Close images" onClick={() => onIndex(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary transition-colors hover:bg-mint"><X className="h-5 w-5" /></button>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-secondary">
          <div className="absolute inset-0 flex transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]" style={{ transform: `translateX(-${i * 100}%)` }}>
            {images.map((src, k) => (
              <img key={k} src={src} alt={`${name} photo ${k + 1}`} className="h-full w-full shrink-0 object-cover" />
            ))}
          </div>
          <button type="button" aria-label="Previous image" onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-card/90 shadow-soft transition-transform hover:scale-105"><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" aria-label="Next image" onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-card/90 shadow-soft transition-transform hover:scale-105"><ChevronRight className="h-5 w-5" /></button>
        </div>
        <div ref={stripRef} className="flex shrink-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {images.map((src, k) => (
            <button key={k} type="button" aria-label={`Show photo ${k + 1}`} aria-current={k === i} onClick={() => onIndex(k)} className={`group relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl ring-2 transition-all ${k === i ? "ring-primary" : "opacity-70 ring-transparent hover:opacity-100"}`}>
              <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span aria-hidden className="absolute inset-0 bg-foreground/0 transition-colors group-hover:bg-foreground/20" />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}