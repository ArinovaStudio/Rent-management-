"use client";

import { useState } from "react";
import { Loader2, MessageSquareText } from "lucide-react";
import { authFetch } from "@/lib/fetch-auth";
import { useSoftRefresh } from "@/lib/use-soft-refresh";

export default function RequestInfoButton({ propertyId, disabled = false }: { propertyId: string; disabled?: boolean }) {
  const refresh = useSoftRefresh();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function requestInfo() {
    if (!note.trim()) return setError("Tell the owner what information is needed.");
    setBusy(true);
    setError("");
    const res = await authFetch(`/api/admin/properties/${propertyId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REQUEST_INFO", note }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(body.error ?? "Could not request more information.");
    setOpen(false);
    setNote("");
    refresh();
  }

  return <div className="relative">
    <button type="button" disabled={disabled} aria-disabled={disabled} title={disabled ? "More information has already been requested" : undefined} onClick={() => { setOpen((v) => !v); setError(""); }} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-amber-100 px-4 py-2 text-xs font-medium text-amber-900 hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"><MessageSquareText className="h-3.5 w-3.5" />Request info{disabled ? " · Sent" : ""}</button>
    {open && <div className="absolute right-0 top-11 z-30 w-80 rounded-2xl bg-background p-4 shadow-xl ring-1 ring-black/10">
      <label className="block text-xs font-medium">What should the owner provide?<textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} rows={3} className="field mt-2 w-full" autoFocus /></label>
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
      <div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => { setOpen(false); setError(""); }} className="rounded-full px-3 py-2 text-xs hover:bg-cream">Cancel</button><button type="button" disabled={busy} onClick={requestInfo} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs text-primary-foreground disabled:opacity-60">{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Send request</button></div>
    </div>}
  </div>;
}
