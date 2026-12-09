import { Suspense } from "react";
import type { Metadata } from "next";
import { ListingsPage } from "@/components/site-pages/ListingsPage";
import { getCities, getLiveProperties, getRecommended, parseListingQuery } from "@/lib/public-properties";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Properties to rent & buy — Urban Real Estate",
  description: "Browse verified apartments, PGs, buildings and villas to rent or buy across India.",
  openGraph: { title: "Properties to rent & buy — Urban Real Estate", description: "Verified, professionally managed homes with zero brokerage.", type: "website" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const query = parseListingQuery(await searchParams);
  const [{ items, total, page, pages }, cities] = await Promise.all([getLiveProperties(query), getCities()]);
  const recommended = total === 0 ? await getRecommended() : [];
  return <Suspense><ListingsPage properties={items} total={total} page={page} pages={pages} cities={cities} recommended={recommended} /></Suspense>;
}
