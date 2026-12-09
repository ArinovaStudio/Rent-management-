"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    liquidGL?: (opts: Record<string, unknown>) => unknown;
  }
}

const SRC = "https://cdn.jsdelivr.net/gh/naughtyduk/liquidGL@main/scripts/liquidGL.js";
let loader: Promise<void> | null = null;

function load(): Promise<void> {
  if (window.liquidGL) return Promise.resolve();
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("liquidGL failed to load"));
      document.head.appendChild(s);
    });
  }
  return loader;
}

/** Applies the liquidGL glass effect to elements matching `selector`; CSS blur stays as fallback. */
export function useLiquidGL(selector: string, overrides: Record<string, unknown> = {}) {
  const key = JSON.stringify(overrides);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    load()
      .then(() => {
        if (cancelled || !window.liquidGL || !document.querySelector(selector)) return;
        try {
          window.liquidGL({
            target: selector,
            snapshot: "body",
            resolution: 1.5,
            refraction: 0.012,
            bevelDepth: 0.08,
            bevelWidth: 0.18,
            frost: 2,
            specular: true,
            shadow: true,
            reveal: "fade",
            tilt: false,
            ...JSON.parse(key),
          });
        } catch {
          /* keep CSS fallback */
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selector, key]);
}
