import type { Metadata } from "next";
import { ContactPage } from "@/components/site-pages/ContactPage";
import { prisma } from "@/lib/db";
import { ABOUT_KEY, normalizeAbout } from "@/lib/about-settings";
import { CONTACT_KEY, normalizeContact } from "@/lib/contact-settings";

// Page is cached. It rebuilds every 5 minutes, and straight away when the admin saves.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contact us — Urban Real Estate",
  description: "Talk to our team about renting, buying, listing your property, partnerships or press.",
  openGraph: { title: "Contact Urban Real Estate", description: "We reply within one working day.", type: "website" },
};

export default async function Page() {
  const rows = await prisma.siteSettings.findMany({ where: { key: { in: [CONTACT_KEY, ABOUT_KEY] } } });
  const value = (key: string) => rows.find((r) => r.key === key)?.value;
  return <ContactPage contact={normalizeContact(value(CONTACT_KEY))} offices={normalizeAbout(value(ABOUT_KEY)).offices} />;
}
