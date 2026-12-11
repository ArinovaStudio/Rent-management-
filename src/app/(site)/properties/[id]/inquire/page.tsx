import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquirePage } from "@/components/site-pages/InquirePage";
import { getLiveProperty } from "@/lib/public-properties";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getLiveProperty((await params).id);
  return {
    title: p ? `Enquire about ${p.name} — Urban Real Estate` : "Enquire — Urban Real Estate",
    description: "Send an enquiry and a property manager will call you back within one working day.",
    openGraph: { title: "Enquire — Urban Real Estate", description: "Send an enquiry about this property.", type: "website" },
    ...(p ? {} : { robots: { index: false } }),
  };
}

export default async function Page({ params }: Props) {
  const p = await getLiveProperty((await params).id);
  if (!p) notFound();
  return <InquirePage p={p} />;
}
