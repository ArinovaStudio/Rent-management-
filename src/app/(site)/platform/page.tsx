import type { Metadata } from "next";
import { PlatformPage } from "@/components/site-pages/PlatformPage";

export const metadata: Metadata = {
  title: "Platform for owners — Urban Real Estate",
  description: "List, fill and run your properties: listings, leads, rent, tasks, notices and analytics in one dashboard.",
  openGraph: { title: "The Urban platform for property owners", description: "One dashboard for listings, leads, rent, maintenance and residents.", type: "website" },
};

export default function Page() {
  return <PlatformPage />;
}
