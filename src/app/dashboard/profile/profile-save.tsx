"use client";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { authFetch } from "@/lib/fetch-auth";
import { useSoftRefresh } from "@/lib/use-soft-refresh";
import { toast } from "@/lib/toast";
import { apiError } from "@/lib/api-error";

export type ProfileValues = { name: string; email: string; phone: string; addressLine1: string; addressLine2: string; city: string; state: string; postalCode: string };
export type ProfileKey = keyof ProfileValues;

const last10 = (s: string) => s.replace(/\D/g, "").slice(-10);

// Draft values + save for the contact card and the Edit dialog. Both talk to PATCH /api/profile.
export function useProfileSave(initial: ProfileValues) {
  const refresh = useSoftRefresh();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const bind = (k: ProfileKey) => ({ value: v[k], onChange: (e: ChangeEvent<HTMLInputElement>) => setV((p) => ({ ...p, [k]: e.target.value })) });
  const reset = () => { setV(initial); setErrors({}); setFormError(""); };
  const emailChanged = v.email.trim().toLowerCase() !== initial.email.toLowerCase();
  const phoneChanged = !!v.phone.trim() && last10(v.phone) !== last10(initial.phone);

  // Sends only the listed fields. Returns true when saved.
  async function save(keys: ProfileKey[], photo?: File | null, removePhoto = false) {
    setBusy(true); setErrors({}); setFormError("");
    const fd = new FormData();
    keys.forEach((k) => fd.append(k, v[k]));
    if (photo) fd.append("photo", photo);
    else if (removePhoto) fd.append("removePhoto", "1");
    const res = await authFetch("/api/profile", { method: "PATCH", body: fd });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErrors(data.fieldErrors ?? {});
      setFormError(data.fieldErrors ? "" : apiError(res, data));
      return false;
    }
    const again = [data.reverify?.email && "email", data.reverify?.phone && "mobile number"].filter(Boolean).join(" and ");
    toast(again ? `Saved. Please verify your new ${again} again.` : "Profile updated.");
    // Tell the sidebar avatar to reload the photo.
    if (photo || removePhoto) window.dispatchEvent(new Event("profile-photo-changed"));
    refresh();
    return true;
  }

  return { v, bind, reset, errors, formError, busy, emailChanged, phoneChanged, save };
}

// Shown while editing, as soon as the email or mobile number differs from what is saved.
export function ReverifyNote({ email, phone }: { email: boolean; phone: boolean }) {
  if (!email && !phone) return null;
  const what = email && phone ? "email and mobile number" : email ? "email" : "mobile number";
  return (
    <p className="rounded-2xl bg-cream px-4 py-3 text-sm">
      You are changing your {what}. After saving, you will have to verify {email && phone ? "them" : "it"} again{email ? " with the 6-digit code we email you" : ""}.
    </p>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      {children}
      {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
    </label>
  );
}
