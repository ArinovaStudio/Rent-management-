"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { GalleryItem } from "@/lib/public-properties";

function useCols() {
  const [cols, setCols] = useState(4);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const mid = window.matchMedia("(min-width: 640px)");
    const set = () => setCols(wide.matches ? 4 : mid.matches ? 3 : 2);
    set();
    wide.addEventListener("change", set);
    mid.addEventListener("change", set);
    return () => { wide.removeEventListener("change", set); mid.removeEventListener("change", set); };
  }, []);
  return cols;
}

const photos = (n: number) => `${n} ${n === 1 ? "photo" : "photos"}`;
const tab = (on: boolean) => `shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${on ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-mint"}`;

export function RoomGallery({ items, name, isPg }: { items: GalleryItem[]; name: string; isPg: boolean }) {
  const cols = useCols();
  const [sel, setSel] = useState<string | null>(null);
  const more = items.length > cols;
  const shown = more ? items.slice(0, cols) : items;

  return (
    <>
      <h2 className="text-2xl font-bold">Gallery</h2>
      <p className="mt-2 text-sm text-muted-foreground">{isPg ? "Photos of each room category." : "Photos of each available flat."}</p>
      <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {shown.map((it, i) => {
          const last = more && i === shown.length - 1;
          return (
            <button key={it.id} type="button" onClick={() => setSel(last ? items[0].id : it.id)} aria-label={last ? "See all photos" : `Open ${it.title}`} className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl bg-secondary text-left">
              <img src={it.images[0]} alt={it.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-3 pt-8 text-white">
                <span className="block truncate text-sm font-semibold">{it.title}</span>
                <span className="block text-xs opacity-90">{photos(it.images.length)}</span>
              </span>
              {last && (
                <>
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-transparent via-background/60 to-background" />
                  <span className="absolute inset-0 flex items-center justify-center gap-1.5 text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                    See All<ArrowRight className="h-4 w-4" />
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <GalleryDialog items={items} name={name} sel={sel} onSel={setSel} />
    </>
  );
}

function GalleryDialog({ items, name, sel, onSel }: { items: GalleryItem[]; name: string; sel: string | null; onSel: (id: string | null) => void }) {
  const item = items.find((i) => i.id === sel) ?? items[0];
  const floors = [...new Set(items.map((i) => i.floor).filter((f): f is number => f != null))].sort((a, b) => a - b);
  const sameFloor = items.filter((i) => i.floor === item.floor);
  return (
    <Dialog open={sel !== null} onOpenChange={(o) => !o && onSel(null)}>
      <DialogContent className="flex h-[min(calc(100dvh-2rem),760px)] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl flex-col gap-3 overflow-hidden rounded-3xl p-4 sm:p-6 [&>button:last-child]:hidden">
        <div className="flex shrink-0 items-center justify-between gap-3">
          <DialogHeader className="text-left">
            <DialogTitle>Gallery</DialogTitle>
            <DialogDescription>{name} · {item.title}</DialogDescription>
          </DialogHeader>
          <button type="button" aria-label="Close gallery" onClick={() => onSel(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary transition-colors hover:bg-mint"><X className="h-5 w-5" /></button>
        </div>

        {floors.length > 0 && (
          <div className="flex shrink-0 gap-2 overflow-x-auto [scrollbar-width:thin]">
            {floors.map((f) => (
              <button key={f} type="button" onClick={() => onSel(items.find((i) => i.floor === f)!.id)} className={tab(f === item.floor)}>Floor {f}</button>
            ))}
          </div>
        )}
        {sameFloor.length > 1 && (
          <div className="flex shrink-0 gap-2 overflow-x-auto [scrollbar-width:thin]">
            {sameFloor.map((i) => <button key={i.id} type="button" onClick={() => onSel(i.id)} className={tab(i.id === item.id)}>{i.title}</button>)}
          </div>
        )}

        <Slider key={item.id} images={item.images} title={item.title} />
      </DialogContent>
    </Dialog>
  );
}

function Slider({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  const n = images.length;
  const go = (d: number) => setI((i + d + n) % n);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    (strip.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [i]);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3" onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-secondary">
        <div className="absolute inset-0 flex transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]" style={{ transform: `translateX(-${i * 100}%)` }}>
          {images.map((src, k) => <img key={src} src={src} alt={`${title} photo ${k + 1}`} loading={k ? "lazy" : "eager"} className="h-full w-full shrink-0 object-cover" />)}
        </div>
        {n > 1 && (
          <>
            <button type="button" aria-label="Previous image" onClick={() => go(-1)} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-card/90 shadow-soft transition-transform hover:scale-105"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Next image" onClick={() => go(1)} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-card/90 shadow-soft transition-transform hover:scale-105"><ChevronRight className="h-5 w-5" /></button>
          </>
        )}
        <span className="absolute bottom-3 right-3 rounded-full bg-card/90 px-3 py-1 text-xs font-medium shadow-soft">{i + 1} / {n}</span>
      </div>
      <div ref={strip} className="flex shrink-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
        {images.map((src, k) => (
          <button key={src} type="button" aria-label={`Show photo ${k + 1}`} aria-current={k === i} onClick={() => setI(k)} className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl ring-2 transition-all ${k === i ? "ring-primary" : "opacity-70 ring-transparent hover:opacity-100"}`}>
            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
