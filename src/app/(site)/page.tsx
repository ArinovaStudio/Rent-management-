import { Suspense } from "react";
import type { Metadata } from "next";
import { HomePage } from "@/components/site-pages/HomePage";
import { getHomeData } from "@/lib/public-properties";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Urban Real Estate — Rent, buy or manage your property",
  description: "Browse homes to rent or buy, or list your property, find tenants and manage rent, maintenance and residents from one platform.",
  openGraph: { title: "Urban Real Estate — Rent, buy or manage your property", description: "One platform for home seekers and home owners.", type: "website" },
};

export default async function Page() {
  const home = await getHomeData();
  return <Suspense><HomePage home={home} /></Suspense>;
}
