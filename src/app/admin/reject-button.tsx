"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { authFetch } from "@/lib/fetch-auth";
import { useSoftRefresh } from "@/lib/use-soft-refresh";
import { apiError } from "@/lib/api-error";

export default function RejectButton({ propertyId }: { propertyId: string }) {
  const refresh = useSoftRefresh();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function reject() {
    if (!note.trim()) return setError("Add a reason for rejecting this property.");
    setBusy(true);
    setError("");
    const res = await authFetch(`/api/admin/properties/${propertyId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REJECT", note }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(apiError(res, body));
    setOpen(false);
    setNote("");
    refresh();
  }

  return <div className="relative flex flex-col items-start gap-1">
    <button type="button" onClick={() => setOpen((v) => !v)} className="flex items-center gap-2 rounded-full bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/20"><X className="h-4 w-4" />Reject</button>
    {open && <div className="absolute right-0 top-11 z-30 w-72 rounded-2xl bg-background p-4 shadow-xl ring-1 ring-black/10">
      <label className="block text-xs font-medium">Reason for rejection<input value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} className="field mt-2 w-full" autoFocus /></label>
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
      <div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => { setOpen(false); setError(""); }} className="rounded-full px-3 py-2 text-xs hover:bg-cream">Cancel</button><button type="button" disabled={busy} onClick={reject} className="rounded-full bg-destructive px-4 py-2 text-xs text-white disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm reject"}</button></div>
    </div>}
  </div>;
}
