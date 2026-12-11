import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SchedulePage } from "@/components/site-pages/SchedulePage";
import { getLiveProperty } from "@/lib/public-properties";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getLiveProperty((await params).id);
  return {
    title: p ? `Schedule a viewing of ${p.name} — Urban Real Estate` : "Schedule a viewing — Urban Real Estate",
    description: "Pick a day and book a viewing for this property.",
    ...(p ? {} : { robots: { index: false } }),
  };
}

export default async function Page({ params }: Props) {
  const p = await getLiveProperty((await params).id);
  if (!p) notFound();
  return <Suspense><SchedulePage p={p} /></Suspense>;
}
