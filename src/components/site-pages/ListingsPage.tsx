"use client";

import type React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useQueryState } from "@/components/site/use-query-state";
import { Search, LayoutGrid, List, Map as MapIcon, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PropertyCard } from "@/components/site/PropertyCard";
import { MapIllo } from "@/components/site/Illustrations";
import { formatPrice, type Property } from "@/data/properties";
import { AMENITY_FILTERS, FURNISHING_FILTERS, TYPE_FILTERS } from "@/lib/listing-filters";

type S = { q: string; type: string; sort: string; beds: number; furnishing: string; view: string; state: string; city: string; maxPrice: number; baths: number; minArea: number; amen: string; avail: boolean; featured: boolean; page: number };

const defaults: S = { q: "", type: "All", sort: "featured", beds: 0, furnishing: "any", view: "grid", state: "All", city: "All", maxPrice: 0, baths: 0, minArea: 0, amen: "", avail: false, featured: false, page: 1 };

type Props = { properties: Property[]; total: number; page: number; pages: number; states: string[]; cities: string[]; recommended: Property[] };

export function ListingsPage({ properties: list, total, page, pages, states, cities, recommended }: Props) {
  // Filters and pages are read by the server (database). `view` only changes the layout, so it stays in the browser.
  const [{ q, type, sort, beds, furnishing, view, state, city, maxPrice, baths, minArea, amen, avail, featured }, update, resetAll, pending] = useQueryState<S>(defaults, { server: true, clientKeys: ["view"] });
  const stateOptions = ["All", ...states];
  const cityOptions = ["All", ...cities];
  const amenList = amen ? amen.split(",") : [];
  const toggleAmen = (a: string) => set({ amen: (amenList.includes(a) ? amenList.filter((x: string) => x !== a) : [...amenList, a]).join(",") });
  const [hover, setHover] = useState<string>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [qInput, setQInput] = useState(q);

  // Any filter change goes back to page 1 (grid / list / map view does not).
  const set = (patch: Partial<S>) => {
    update(Object.keys(patch).some((k) => !["view", "page"].includes(k)) ? { ...patch, page: 1 } : patch);
    if (Object.keys(patch).some((k) => !["q", "view", "sort", "page"].includes(k))) toast.success("Filters applied !", { id: "filters", duration: 2000 });
  };
  const reset = () => { setQInput(""); resetAll(); };

  // Search waits until typing pauses, so each key press does not hit the database.
  useEffect(() => {
    if (qInput === q) return;
    const t = setTimeout(() => set({ q: qInput }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput]);

  const Filters = (
    <div className="space-y-7">
      <FilterGroup title="Property type">
        {TYPE_FILTERS.map((t) => <Chip key={t} on={type === t} onClick={() => set({ type: t })}>{t}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Bedrooms">
        {[0, 1, 2, 3, 4].map((b) => <Chip key={b} on={beds === b} onClick={() => set({ beds: b })}>{b === 0 ? "Any" : `${b}+`}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Furnishing">
        {FURNISHING_FILTERS.map((f) => <Chip key={f} on={furnishing === f} onClick={() => set({ furnishing: f })}>{f === "any" ? "Any" : f}</Chip>)}
      </FilterGroup>
      <FilterGroup title="State">
        {stateOptions.map((s) => <Chip key={s} on={state === s} onClick={() => set({ state: s, city: "All" })}>{s}</Chip>)}
      </FilterGroup>
      {state !== "All" && (
        <FilterGroup title="City">
          {cityOptions.map((c) => <Chip key={c} on={city === c} onClick={() => set({ city: c })}>{c}</Chip>)}
        </FilterGroup>
      )}
      <div>
        <p className="mb-3 flex justify-between text-xs font-medium uppercase tracking-widest text-muted-foreground"><span>Max rent / month</span><span className="text-foreground">{maxPrice ? `₹${maxPrice.toLocaleString("en-IN")}` : "Any"}</span></p>
        <input type="range" min={0} max={100000} step={5000} value={maxPrice} onChange={(e) => set({ maxPrice: +e.target.value })} aria-label="Max price" className="w-full accent-primary" />
      </div>
      <FilterGroup title="Bathrooms">
        {[0, 1, 2, 3].map((b) => <Chip key={b} on={baths === b} onClick={() => set({ baths: b })}>{b === 0 ? "Any" : `${b}+`}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Min. area">
        {[0, 500, 1000, 1500, 2500].map((a) => <Chip key={a} on={minArea === a} onClick={() => set({ minArea: a })}>{a === 0 ? "Any" : `${a}+ ft²`}</Chip>)}
      </FilterGroup>
      <FilterGroup title="Amenities">
        {AMENITY_FILTERS.map((a) => <Chip key={a} on={amenList.includes(a)} onClick={() => toggleAmen(a)}>{a}</Chip>)}
      </FilterGroup>
      <label className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-3 text-sm font-medium">
        Has a vacant unit
        <input type="checkbox" checked={avail} onChange={(e) => set({ avail: e.target.checked })} className="h-4 w-4 accent-primary" />
      </label>
      <button type="button" onClick={reset} className="block text-sm font-medium text-primary">Reset filters</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-28 sm:px-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Marketplace</p>
        <h1 className="mt-2 text-4xl font-bold md:text-5xl">Properties</h1>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-3xl bg-card p-6 ring-1 ring-border">{Filters}</div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-card p-2 ring-1 ring-border">
            <button type="button" onClick={() => setFiltersOpen(true)} className="flex items-center gap-2 rounded-xl bg-secondary px-3 py-2 text-sm font-medium lg:hidden"><SlidersHorizontal className="h-4 w-4" />Filters</button>
            <label className="flex min-w-0 flex-1 basis-56 items-center gap-2 rounded-xl bg-secondary px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="City, locality or name" aria-label="Search" className="w-full bg-transparent py-2 text-sm outline-none" />
            </label>
            <p className="px-2 text-sm text-muted-foreground"><span className="font-semibold text-foreground">{total}</span> results</p>
            <select value={featured ? "featured" : sort} onChange={(e) => {
              const v = e.target.value;
              if (v === "featured") set({ featured: true, sort: "newest" });
              else set({ featured: false, sort: v });
            }} aria-label="Sort" className="rounded-xl bg-secondary px-3 py-2 text-sm">
              <option value="all">All</option>
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
            <div className="flex rounded-xl bg-secondary p-1">
              {([["grid", LayoutGrid], ["list", List], ["map", MapIcon]] as const).map(([v, I]) => (
                <button key={v} type="button" aria-label={`${v} view`} onClick={() => set({ view: v })} className={`rounded-lg p-1.5 ${view === v ? "bg-card shadow-sm" : "text-muted-foreground"}`}><I className="h-4 w-4" /></button>
              ))}
            </div>
          </div>

          <div className={`transition-opacity duration-200 ${pending ? "pointer-events-none opacity-50" : ""}`} aria-busy={pending}>
            {view === "map" ? (
              <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="space-y-4">
                  {list.map((p) => <div key={p.id} onMouseEnter={() => setHover(p.id)}><PropertyCard p={p} layout="row" /></div>)}
                </div>
                <div className="sticky top-28 hidden h-[calc(100vh-8rem)] overflow-hidden rounded-3xl ring-1 ring-border xl:block">
                  <MapIllo className="h-full w-full" active={hover} pins={list.map((p) => ({ id: p.id, x: p.pos.x, y: p.pos.y, label: formatPrice(p).replace("/mo", "") }))} />
                </div>
              </div>
            ) : (
              <div className={`mt-6 grid gap-4 ${view === "list" ? "" : "sm:grid-cols-2"}`}>
                {list.map((p) => <PropertyCard key={p.id} p={p} layout={view === "list" ? "row" : "auto"} />)}
              </div>
            )}

            {pages > 1 && <Pager page={page} pages={pages} />}

            {list.length === 0 && (
              <>
                <p className="mt-6 rounded-3xl bg-secondary p-8 text-center text-muted-foreground">No properties match these filters. <button type="button" onClick={reset} className="font-medium text-primary">Reset filters</button></p>
                {recommended.length > 0 && (
                  <section className="mt-10">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">You might like</p>
                    <h2 className="mt-1 text-2xl font-bold">Recommended properties</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      {recommended.map((p) => <PropertyCard key={p.id} p={p} />)}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[60] bg-ink/40 lg:hidden" onClick={() => setFiltersOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between"><p className="font-display text-lg font-semibold">Filters</p><button type="button" aria-label="Close" onClick={() => setFiltersOpen(false)}><X className="h-5 w-5" /></button></div>
            {Filters}
            <button type="button" onClick={() => setFiltersOpen(false)} className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground">Show {total} results</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Real links (not buttons): open in new tab, crawlable, and no prefetch so a long page list does not hit the server.
function Pager({ page, pages }: { page: number; pages: number }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const href = (n: number) => {
    const next = new URLSearchParams(params.toString());
    if (n <= 1) next.delete("page"); else next.set("page", String(n));
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };
  const nums = [...new Set([1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages))].sort((a, b) => a - b);
  const box = "grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-medium";
  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? <Link href={href(page - 1)} prefetch={false} aria-label="Previous page" className={`${box} bg-secondary hover:bg-accent`}><ChevronLeft className="h-4 w-4" /></Link> : <span className={`${box} bg-secondary opacity-40`}><ChevronLeft className="h-4 w-4" /></span>}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - (nums[i - 1] ?? 0) > 1 && <span className="px-1 text-muted-foreground">…</span>}
          <Link href={href(n)} prefetch={false} aria-current={n === page ? "page" : undefined} className={`${box} ${n === page ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent"}`}>{n}</Link>
        </span>
      ))}
      {page < pages ? <Link href={href(page + 1)} prefetch={false} aria-label="Next page" className={`${box} bg-secondary hover:bg-accent`}><ChevronRight className="h-4 w-4" /></Link> : <span className={`${box} bg-secondary opacity-40`}><ChevronRight className="h-4 w-4" /></span>}
    </nav>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${on ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent"}`}>{children}</button>;
}
