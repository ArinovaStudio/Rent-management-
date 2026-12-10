"use client";

import { useEffect, useState } from "react";
import type { Office } from "@/lib/about-settings";

export function OfficeMap({ office }: { office: Office }) {
  const query = office.map || `${office.address}, ${office.city}`;
  const [shown, setShown] = useState(query);
  useEffect(() => {
    const timer = setTimeout(() => setShown(query), 300);
    return () => clearTimeout(timer);
  }, [query]);
  return <iframe key={shown} title="Office location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(shown)}&z=14&output=embed`} className="absolute inset-0 h-full w-full border-0" />;
}
