"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useLiquidGL } from "./useLiquidGL";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/properties", label: "Properties" },
  { to: "/platform", label: "Platform" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary text-primary-foreground">U</span>
      Urban Real Estate
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The glass library's own shadow and rim never turn off, so the nav handles them itself on scroll.
  useLiquidGL(".liquid-nav", { shadow: false, specular: false });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <div
        className={cn(
          "relative mx-auto max-w-6xl rounded-full border transition-all duration-500 ease-out",
          scrolled
            ? "-translate-y-[3px] border-card/60 shadow-[0_12px_32px_-10px_oklch(0.17_0.01_160/0.28),0_2px_8px_-2px_oklch(0.17_0.01_160/0.12)]"
            : "translate-y-0 border-transparent shadow-none",
        )}
      >
        <div
          aria-hidden
          className="liquid-nav liquidGL pointer-events-none absolute inset-0 rounded-full"
        />
        <div data-liquid-ignore className="relative z-10 flex items-center justify-between px-4 py-2.5">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link key={n.to} href={n.to} className={cn("rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary", pathname === n.to || pathname.startsWith(n.to + "/") ? "bg-secondary text-foreground" : "")}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href={{ pathname: "/", query: { for: "owners" } }} className="rounded-full px-4 py-2 text-sm font-medium">For owners</Link>
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-medium">Log in</Link>
          <Link href="/properties" className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground">Find a home</Link>
        </div>
        <button className="md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        </div>
      </div>
      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl bg-card p-3 shadow-soft md:hidden">
          {nav.map((n) => (
            <Link key={n.to} href={n.to} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-secondary">{n.label}</Link>
          ))}
          <Link href="/login" onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-secondary">Log in</Link>
        </div>
      )}
    </header>
  );
}
