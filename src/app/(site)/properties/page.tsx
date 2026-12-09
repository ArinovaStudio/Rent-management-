import { Suspense } from "react";
import type { Metadata } from "next";
import { ListingsPage } from "@/components/site-pages/ListingsPage";
import { getCities, getLiveProperties, getRecommended, getStates, parseListingQuery } from "@/lib/public-properties";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Properties to rent & buy — Urban Real Estate",
  description: "Browse verified apartments, PGs, buildings and villas to rent or buy across India.",
  openGraph: { title: "Properties to rent & buy — Urban Real Estate", description: "Verified, professionally managed homes with zero brokerage.", type: "website" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const query = parseListingQuery(await searchParams);
  const [{ items, total, page, pages }, states, cities] = await Promise.all([
    getLiveProperties(query),
    getStates(),
    getCities(query.state !== "All" ? query.state : undefined),
  ]);
  const recommended = total === 0 ? await getRecommended() : [];
  return <Suspense><ListingsPage properties={items} total={total} page={page} pages={pages} states={states} cities={cities} recommended={recommended} /></Suspense>;
}