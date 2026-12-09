import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyPage } from "@/components/site-pages/PropertyPage";
import { ViewTracker } from "@/components/site/ViewTracker";
import { getLiveProperty, getSimilar } from "@/lib/public-properties";

// Page is built once, then reused for 60 seconds: fast for visitors, availability is never older than a minute.
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getLiveProperty((await params).id);
  if (!p) return { title: "Property — Urban Real Estate", robots: { index: false } };
  const description = (p.summary || p.description || `${p.type} for rent in ${p.locality}, ${p.city}`).slice(0, 160);
  return {
    title: `${p.name}, ${p.locality} — Urban Real Estate`,
    description,
    openGraph: { title: `${p.name} — Urban Real Estate`, description, type: "website" },
  };
}

export default async function Page({ params }: Props) {
  const p = await getLiveProperty((await params).id);
  if (!p) notFound();
  const similar = await getSimilar(p);
  return <><ViewTracker id={p.id} /><PropertyPage p={p} similar={similar} /></>;
}
