import type { Metadata } from "next";
import { ContactPage } from "@/components/site-pages/ContactPage";

export const metadata: Metadata = {
  title: "Contact us — Urban Real Estate",
  description: "Talk to our team about renting, buying, listing your property, partnerships or press. Offices in Bengaluru, Pune, Mumbai and Hyderabad.",
  openGraph: { title: "Contact Urban Real Estate", description: "We reply within one working day.", type: "website" },
};

export default function Page() {
  return <ContactPage />;
}
