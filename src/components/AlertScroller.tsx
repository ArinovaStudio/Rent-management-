"use client";
import { useEffect } from "react";

export default function AlertScroller() {
  useEffect(() => {
    let timer: number | undefined;
    let target: Element | null = null;

    const reveal = () => {
      const el = target;
      target = null;
      if (!el || !el.isConnected) return;
      const r = el.getBoundingClientRect();
      if (r.height === 0 || (r.top >= 80 && r.bottom <= window.innerHeight - 20)) return; // already visible
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    const alertOf = (n: Node): Element | null => {
      const el = n instanceof Element ? n : n.parentElement;
      if (!el) return null;
      const a = el.closest('[role="alert"]') ?? el.querySelector('[role="alert"]');
      return a && !a.hasAttribute("data-no-alert-scroll") ? a : null;
    };

    const observer = new MutationObserver((list) => {
      for (const m of list) {
        const nodes = m.type === "childList" ? Array.from(m.addedNodes) : [m.target];
        for (const n of nodes) {
          const a = alertOf(n);
          if (a) target = a;
        }
      }
      if (!target) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(reveal, 60);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, []);
  return null;
}
