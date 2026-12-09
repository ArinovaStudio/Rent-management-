"use client";
import { useEffect } from "react";

// Tells the server a visitor opened this property (counted once per visitor per day).
export function ViewTracker({ id }: { id: string }) {
  useEffect(() => { fetch(`/api/properties/${id}/view`, { method: "POST", keepalive: true }).catch(() => {}); }, [id]);
  return null;
}
