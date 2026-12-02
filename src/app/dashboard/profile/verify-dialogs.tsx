"use client";
import { useState } from "react";
import Dialog from "./profile-dialog";
import { authFetch } from "@/lib/fetch-auth";
import { useSoftRefresh } from "@/lib/use-soft-refresh";
import { toast } from "@/lib/toast";
import { apiError } from "@/lib/api-error";

const solid = "rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60";
const ghost = "rounded-full bg-cream px-5 py-2 text-sm font-medium hover:bg-cream/70 disabled:opacity-60";
const codeBox = "field max-w-[12rem] text-center text-xl tracking-[0.4em]";

async function post(url: string, body?: unknown) {
  const res = await authFetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  return res.ok ? { ok: true as const } : { ok: false as const, error: apiError(res, data) };
}

// ---- Email: send a 6-digit code to the saved address, then confirm it (same endpoints the dashboard banner uses) ----
export function EmailOtpDialog({ email, onClose }: { email: string; onClose: () => void }) {
  const refresh = useSoftRefresh();
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true); setError("");
    const r = await post("/api/verify/email/send");
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setSent(true);
    toast(`Code sent to ${email}.`);
  }
  async function confirm() {
    setBusy(true); setError("");
    const r = await post("/api/verify/email/confirm", { code });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("Email verified.");
    refresh();
    onClose();
  }

  return (
    <Dialog
      title="Verify your email"
      subtitle={sent ? `Enter the 6-digit code we sent to ${email}.` : `We will send a 6-digit code to ${email}.`}
      onClose={onClose}
      footer={
        !sent ? (
          <button type="button" className={solid} disabled={busy} onClick={send}>{busy ? "Sending…" : "Send code"}</button>
        ) : (
          <>
            <button type="button" className={ghost} disabled={busy} onClick={send}>Resend code</button>
            <button type="button" className={solid} disabled={busy || code.length !== 6} onClick={confirm}>{busy ? "Checking…" : "Verify"}</button>
          </>
        )
      }
    >
      {sent && (
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted-foreground">6-digit code</span>
          <input className={codeBox} inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
        </label>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </Dialog>
  );
}

// ---- Mobile: card only. There is no SMS service yet, so nothing is sent and nothing can be verified. ----
export function PhoneOtpDialog({ phone, onClose }: { phone: string; onClose: () => void }) {
  return (
    <Dialog
      title="Verify your mobile number"
      subtitle={`Code for ${phone}`}
      onClose={onClose}
      footer={<><button type="button" className={ghost} onClick={onClose}>Close</button><button type="button" className={solid} disabled>Verify</button></>}
    >
      <label className="grid gap-1.5 text-sm">
        <span className="text-muted-foreground">6-digit code</span>
        <input className={codeBox} inputMode="numeric" maxLength={6} disabled placeholder="······" />
      </label>
      <p className="rounded-2xl bg-cream px-4 py-3 text-sm">Mobile verification by SMS is not available yet. Nothing more is needed from you for now.</p>
    </Dialog>
  );
}
