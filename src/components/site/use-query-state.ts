"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Primitive = string | number | boolean;

/**
 * Filters that live in the URL (?type=PG&beds=2). Reading uses useSearchParams.
 * Default: writing uses history.replaceState, so a change never triggers a server round trip.
 * { server: true }: writing uses router.replace so the server re-reads the page (filters + pagination in the database).
 *   The chips switch at once (local override) and `pending` is true until the new page arrives.
 *   `clientKeys` are changes the server does not care about (e.g. grid/list view); those still use replaceState.
 * Values equal to their default are removed from the URL.
 */
export function useQueryState<S extends Record<string, Primitive>>(defaults: S, opts: { server?: boolean; clientKeys?: string[] } = {}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [over, setOver] = useState<Partial<S>>({});
  const latest = useRef<string | null>(null); // newest query string while a navigation is still running
  const key = params.toString();

  useEffect(() => { setOver({}); latest.current = null; }, [key]);

  const fromUrl = useMemo(() => {
    const out: Record<string, Primitive> = {};
    for (const k of Object.keys(defaults)) {
      const raw = params.get(k);
      const d = defaults[k] as Primitive;
      if (raw === null) out[k] = d;
      else if (typeof d === "number") { const n = Number(raw); out[k] = Number.isFinite(n) ? n : d; }
      else if (typeof d === "boolean") out[k] = raw === "true";
      else out[k] = raw;
    }
    return out as S;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const values = useMemo(() => ({ ...fromUrl, ...over }) as S, [fromUrl, over]);

  function update(patch: Partial<S>) {
    const clientOnly = !opts.server || Object.keys(patch).every((k) => opts.clientKeys?.includes(k));
    const next = new URLSearchParams(clientOnly ? window.location.search : (latest.current ?? window.location.search));
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === defaults[k]) next.delete(k);
      else next.set(k, String(v));
    }
    const qs = next.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    if (clientOnly) { window.history.replaceState(null, "", url); return; }
    latest.current = qs;
    setOver((o) => ({ ...o, ...patch }));
    startTransition(() => router.replace(url, { scroll: false }));
  }

  function reset() {
    if (!opts.server) { window.history.replaceState(null, "", pathname); return; }
    latest.current = "";
    setOver({ ...defaults });
    startTransition(() => router.replace(pathname, { scroll: false }));
  }

  return [values, update, reset, pending] as const;
}
