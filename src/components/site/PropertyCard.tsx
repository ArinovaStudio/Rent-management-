"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BedDouble, Bath, Maximize, MapPin, Heart, Images, ArrowUpRight, Clock, Building2, Layers, Users, Car, Ruler, Video, FileCheck2, CalendarClock, ImageOff } from "lucide-react";
import { toast } from "sonner";
import gsap from "gsap";
import { formatPrice, type Property } from "@/data/properties";

function timeAgo(date: string) {
  const days = Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 86400000));
  if (days < 1) return "today";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.round(days / 30)}mo ago`;
  return `${Math.round(days / 365)}y ago`;
}

const ICONS = { bed: BedDouble, bath: Bath, area: Maximize, plot: Ruler, floors: Layers, units: Building2, sharing: Users, parking: Car } as const;

/** Horizontal on phones, vertical card from sm up. */
export function PropertyCard({ p, layout = "auto" }: { p: Property; layout?: "auto" | "row" }) {
  const [saved, setSaved] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [idx, setIdx] = useState(0);
  const heartRef = useRef<HTMLButtonElement>(null);
  const row = layout === "row";
  const occupancy = Math.round(((p.units - p.available) / p.units) * 100);
  const hasPhotos = p.hasPhotos !== false;
  const images = hasPhotos ? [p.cover, ...p.gallery.filter((g) => g !== p.cover)] : [];
  // Database listings send type-aware highlights; the static demo data falls back to bed / bath / area.
  const stats = p.highlights ?? [
    { icon: "bed" as const, text: `${p.beds} bd` }, { icon: "bath" as const, text: `${p.baths} ba` }, { icon: "area" as const, text: `${p.area} ft²` },
  ];
  const unitWord = p.type === "PG" ? "beds" : "flats";

  useEffect(() => {
    if (!hovered || images.length < 2) { setIdx(0); return; }
    const t = setInterval(() => setIdx((i) => (i + 1 < images.length ? i + 1 : i)), 1100);
    return () => clearInterval(t);
  }, [hovered, images.length]);

  const toggleSave = () => {
    const next = !saved;
    setSaved(next);
    if (heartRef.current) gsap.fromTo(heartRef.current, { scale: 0.75 }, { scale: 1, duration: 0.35, ease: "back.out(3)" });
    toast.success(next ? "Property added to your favourites" : "Removed from your favourites", { duration: 2000 });
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative overflow-hidden rounded-3xl bg-card ring-1 ring-border transition-all duration-500 hover:shadow-soft ${row ? "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "grid grid-cols-[132px_minmax(0,1fr)] sm:block"}`}
    >
      <Link href={`/properties/${p.id}`} className={`relative block overflow-hidden ${row ? "h-full min-h-56" : "h-full sm:aspect-[4/3] sm:h-auto"}`}>
        {!hasPhotos && <div className="absolute inset-0 grid place-items-center bg-secondary text-muted-foreground"><ImageOff className="h-8 w-8" /></div>}
        {images.map((src, i) => (
          <img key={src + i} src={src} alt={i === 0 ? p.name : ""} loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 group-hover:scale-105 ${i === idx ? "opacity-100" : "opacity-0"}`} />
        ))}
        <div className="absolute inset-x-0 top-0 hidden items-start gap-2 p-3 sm:flex">
          <span className="rounded-full bg-card/90 px-3 py-1 text-xs font-medium">{p.listing === "sale" ? "For sale" : "For rent"}</span>
          {p.featured && <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">Featured</span>}
        </div>
        {(images.length > 0 || p.hasVideo) && (
          <div className="absolute bottom-3 left-3 hidden items-center gap-1.5 sm:flex">
            {images.length > 0 && <span className="flex items-center gap-1 rounded-full bg-ink/60 px-2.5 py-1 text-xs text-ink-foreground backdrop-blur"><Images className="h-3 w-3" />{hovered ? `${idx + 1}/${images.length}` : images.length}</span>}
            {p.hasVideo && <span className="flex items-center gap-1 rounded-full bg-ink/60 px-2.5 py-1 text-xs text-ink-foreground backdrop-blur"><Video className="h-3 w-3" />Video</span>}
          </div>
        )}
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 hidden gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:flex">
            {images.map((_, i) => <span key={i} className={`h-1.5 rounded-full bg-card transition-all duration-300 ${i === idx ? "w-4" : "w-1.5 opacity-60"}`} />)}
          </div>
        )}
      </Link>
      <button ref={heartRef} type="button" aria-label={saved ? "Remove from saved" : "Save"} onClick={toggleSave} className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-card/90">
        <Heart className={`h-4 w-4 transition-colors ${saved ? "fill-primary text-primary" : ""}`} />
      </button>
      <div className="min-w-0 space-y-3 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md bg-mint px-2 py-0.5 font-medium text-primary">{p.type}</span>
          {p.handover && <span className="flex items-center gap-1"><CalendarClock className="h-3 w-3" />Handover {p.handover}</span>}
          {p.hasTitleDeed && <span className="ml-auto mr-8 hidden items-center gap-1 sm:flex sm:mr-0"><FileCheck2 className="h-3 w-3 text-primary" />Title deed</span>}
        </div>
        <Link href={`/properties/${p.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-semibold sm:text-lg">{p.name}</h3>
            <p className="flex items-center gap-1 truncate text-xs text-muted-foreground sm:text-sm"><MapPin className="h-3.5 w-3.5 shrink-0" />{p.locality}, {p.city}{p.state ? `, ${p.state}` : ""}</p>
            {p.developer && <p className="truncate text-[11px] text-muted-foreground">by {p.developer}</p>}
          </div>
          <span className="hidden shrink-0 text-right sm:block">
            {p.furnishing && <span className="block text-[11px] text-muted-foreground">{p.furnishing}</span>}
            {p.facing && <span className="block text-[11px] font-medium">{p.facing} facing</span>}
          </span>
        </Link>
        {stats.length > 0 && (
          <div className="flex divide-x divide-border rounded-2xl bg-secondary/60 py-2 text-xs text-muted-foreground">
            {stats.map((h) => { const I = ICONS[h.icon]; return <span key={h.icon + h.text} className="flex flex-1 items-center justify-center gap-1 px-1"><I className="h-3.5 w-3.5 shrink-0" />{h.text}</span>; })}
          </div>
        )}
        {p.summary && <p className="line-clamp-2 hidden text-xs text-muted-foreground sm:block">{p.summary}</p>}
        {/* {p.tags.length > 0 && <div className="hidden flex-wrap gap-1.5 sm:flex">
          {p.tags.slice(0, 3).map((t) => <span key={t} className="rounded-full bg-mint/70 px-2.5 py-1 text-[11px] font-medium text-accent-foreground">{t}</span>)}
        </div>} */}
        {p.listing === "rent" && p.units > 1 && p.type !== "Apartment" && (
          <div className="hidden sm:block">
            <div className="flex justify-between text-[11px] text-muted-foreground"><span>{p.available} of {p.units} {unitWord} available</span><span>{occupancy}% occupied</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-secondary"><div className="h-1.5 rounded-full bg-primary/70" style={{ width: `${occupancy}%` }} /></div>
          </div>
        )}
        <div className="flex items-end justify-between gap-2 border-t pt-3">
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-primary sm:text-lg">{formatPrice(p)}</p>
            {p.pricePerSqm ? <p className="hidden text-[11px] text-muted-foreground sm:block">₹{p.pricePerSqm.toLocaleString("en-IN")} per m²</p> : null}
          </div>
          <div className="relative hidden h-8 shrink-0 sm:block">
            <span className="flex h-8 items-center gap-2 text-xs text-muted-foreground transition-all duration-300 group-hover:-translate-y-1 group-hover:opacity-0">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-blush text-[10px] font-semibold text-foreground">{p.manager.initials}</span>
              <span className="text-right leading-tight"><span className="block max-w-[7rem] truncate">{p.manager.name}</span><span className="flex items-center justify-end gap-1 text-[10px]"><Clock className="h-2.5 w-2.5" />{timeAgo(p.publishedAt)}</span></span>
            </span>
            <Link href={`/properties/${p.id}`} className="absolute inset-y-0 right-0 flex translate-y-1 items-center gap-1 rounded-full bg-primary px-3.5 text-xs font-medium text-primary-foreground opacity-0 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100">
              Open<ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
