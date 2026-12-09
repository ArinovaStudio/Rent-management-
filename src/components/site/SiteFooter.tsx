import Link from "next/link";
import { Logo } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="[&_a]:text-ink-foreground"><Logo /></div>
          <p className="mt-4 max-w-sm text-sm text-ink-foreground/70">Managed homes, PGs and villas across India — listed directly by owners, run by real property managers.</p>
        </div>
        {[
          { h: "Explore", l: [["/properties", "All properties"], ["/about", "About us"], ["/platform", "For owners"]] },
          { h: "Company", l: [["/contact", "Contact"], ["/about", "Careers"], ["/about", "Press"]] },
        ].map((c) => (
          <div key={c.h} className="md:col-span-2">
            <p className="text-xs uppercase tracking-widest text-ink-foreground/50">{c.h}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {c.l.map(([to, label]) => (
                <li key={label}><Link href={to ?? "/"} className="text-ink-foreground/80 hover:text-ink-foreground">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div className="md:col-span-3">
          <p className="text-xs uppercase tracking-widest text-ink-foreground/50">Office</p>
          <p className="mt-4 text-sm text-ink-foreground/80">12 Residency Road<br />Bengaluru 560025<br />hello@urbanrealestate.in</p>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10 py-6 text-center text-xs text-ink-foreground/50">© 2026 Urban Real Estate. All rights reserved.</div>
    </footer>
  );
}
