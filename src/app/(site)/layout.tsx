import type { ReactNode } from "react";
import { DM_Sans, Inter } from "next/font/google";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Toaster } from "@/components/ui/sonner";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Public website. `tw` = scoped Tailwind reset (see globals.css), `site` = public-site colours and fonts.
// Admin / dashboard / login pages are outside this group and keep their own look.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`tw site ${dmSans.variable} ${inter.variable}`}>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <Toaster position="bottom-center" />
    </div>
  );
}
