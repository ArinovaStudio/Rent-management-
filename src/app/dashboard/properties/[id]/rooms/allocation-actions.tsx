"use client";
import { useEffect, useRef, useState } from "react";
import { useSoftRefresh } from "@/lib/use-soft-refresh";
import { toast } from "@/lib/toast";

type Timer = ReturnType<typeof setTimeout> | undefined;

export default function AllocationActions({ allocationId, residentUrl, housemate = false, compact = false }: { allocationId: string; residentUrl: string; housemate?: boolean; compact?: boolean }) {
  const refresh = useSoftRefresh();
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const copyTimer = useRef<Timer>(undefined);
  const confirmTimer = useRef<Timer>(undefined);
  useEffect(() => () => { clearTimeout(copyTimer.current); clearTimeout(confirmTimer.current); }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${residentUrl}`);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Could not copy the link.", "error");
    }
  }

  function ask() {
    setConfirming(true);
    clearTimeout(confirmTimer.current);
    confirmTimer.current = setTimeout(() => setConfirming(false), 6000);
  }

  async function checkout() {
    setBusy(true);
    const send = () => fetch(`/api/allocations/${allocationId}`, { method: "PATCH" });
    let res = await send();
    if (res.status === 401 && (await fetch("/api/auth/refresh", { method: "POST" })).ok) {
      res = await send();
    }
    setBusy(false);
    setConfirming(false);
    if (res.ok) {
      toast("Resident checked out. Their bed is available again.");
      refresh();
    } else {
      toast((await res.json().catch(() => ({}))).error ?? "Could not check out resident.", "error");
    }
  }

  const btn = compact
    ? "whitespace-nowrap rounded-full border border-foreground/15 px-2.5 py-1 text-xs transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
    : "rounded-full bg-background px-4 py-2 text-sm hover:bg-background/70";
  const danger = compact
    ? "whitespace-nowrap rounded-full border border-destructive bg-destructive px-2.5 py-1 text-xs text-white transition-colors hover:bg-destructive/90 disabled:opacity-60"
    : "rounded-full bg-destructive px-4 py-2 text-sm text-white hover:bg-destructive/90 disabled:opacity-60";
  return (
    <div className={compact ? "flex flex-nowrap justify-end gap-1.5" : "flex flex-wrap gap-2"}>
      {confirming ? (
        <>
          <button type="button" className={danger} onClick={checkout} disabled={busy} title="Their bed will become available">{busy ? "Checking out…" : "Confirm"}</button>
          <button type="button" className={btn} onClick={() => setConfirming(false)} disabled={busy}>Cancel</button>
        </>
      ) : (
        <>
          {!housemate && <a className={btn} href={residentUrl} target="_blank" rel="noreferrer">{compact ? "Open" : "Open link"}</a>}
          {!housemate && (
            <button type="button" className={`${btn} ${copied ? "!border-primary !bg-primary !text-primary-foreground" : ""}`} onClick={copy} aria-live="polite">
              {copied ? "Copied" : compact ? "Copy" : "Copy link"}
            </button>
          )}
          <button type="button" className={btn} onClick={ask}>Check out</button>
        </>
      )}
    </div>
  );
}