"use client";
import { useState } from "react";
import { Mail, MapPin, Pencil, Phone } from "lucide-react";
import { Panel } from "@/components/admin/AdminShell";
import { EmailOtpDialog, PhoneOtpDialog } from "./verify-dialogs";
import { Field, ReverifyNote, useProfileSave, type ProfileKey, type ProfileValues } from "./profile-save";

const ghost = "rounded-full bg-cream px-4 py-1.5 text-xs font-medium hover:bg-cream/70 disabled:opacity-60";
const solid = "rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-ink disabled:opacity-60";

// Contact box. The pencil turns the text into inputs; Save and Discard take the pencil's place.
// Owner-profile accounts can edit email, mobile and address; accounts without a profile (Super Admin) only the email.
export default function ContactCard({ values, emailVerified, phoneVerified, hasProfile, canVerifyEmail }: { values: ProfileValues; emailVerified: boolean; phoneVerified: boolean; hasProfile: boolean; canVerifyEmail: boolean }) {
  const [editing, setEditing] = useState(false);
  const [verify, setVerify] = useState<null | "email" | "phone">(null);
  const f = useProfileSave(values);

  const keys: ProfileKey[] = hasProfile ? ["email", "phone", "addressLine1", "addressLine2", "city", "state", "postalCode"] : ["email"];
  const address = [values.addressLine1, values.addressLine2, values.city, values.state, values.postalCode].filter(Boolean).join(", ");

  const open = () => { f.reset(); setEditing(true); };
  const discard = () => { f.reset(); setEditing(false); };
  async function save() { if (await f.save(keys)) setEditing(false); }

  const link = "ml-2 text-xs text-primary hover:underline";
  const input = (k: ProfileKey, extra?: { placeholder?: string; inputMode?: "numeric" | "tel" }) => (
    <input className="field" {...f.bind(k)} {...extra} />
  );

  return (
    <Panel className="shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Contact</h2>
        {editing ? (
          <div className="flex gap-2">
            <button type="button" className={ghost} disabled={f.busy} onClick={discard}>Discard</button>
            <button type="button" className={solid} disabled={f.busy} onClick={save}>{f.busy ? "Saving…" : "Save"}</button>
          </div>
        ) : (
          <button type="button" aria-label="Edit contact details" onClick={open} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-cream"><Pencil className="h-4 w-4" /></button>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <Field label="Email" error={f.errors.email}>{input("email")}</Field>
          {hasProfile && (
            <>
              <Field label="Mobile number" error={f.errors.phone}>{input("phone", { inputMode: "tel", placeholder: "e.g. 9876543210" })}</Field>
              <Field label="Address line 1" error={f.errors.addressLine1}>{input("addressLine1")}</Field>
              <Field label="Address line 2 (optional)" error={f.errors.addressLine2}>{input("addressLine2")}</Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="City" error={f.errors.city}>{input("city")}</Field>
                <Field label="State" error={f.errors.state}>{input("state")}</Field>
              </div>
              <Field label="PIN code" error={f.errors.postalCode}>{input("postalCode", { inputMode: "numeric" })}</Field>
            </>
          )}
          <ReverifyNote email={f.emailChanged} phone={f.phoneChanged} />
          {f.formError && <p role="alert" className="text-sm text-destructive">{f.formError}</p>}
        </div>
      ) : (
        <ul className="space-y-4 text-sm">
          <li className="flex gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0"><p className="break-all font-medium">{values.email}</p><p className={`text-xs ${emailVerified ? "text-primary" : "text-muted-foreground"}`}>{emailVerified ? "Verified" : "Not verified"}{!emailVerified && canVerifyEmail && <button type="button" className={link} onClick={() => setVerify("email")}>Verify</button>}</p></div>
          </li>
          {hasProfile && (
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0"><p className="font-medium">{values.phone || "No mobile number"}</p>{values.phone && <p className={`text-xs ${phoneVerified ? "text-primary" : "text-muted-foreground"}`}>{phoneVerified ? "Verified" : "Not verified"}{!phoneVerified && <button type="button" className={link} onClick={() => setVerify("phone")}>Verify</button>}</p>}</div>
            </li>
          )}
          {address && (
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="font-medium">{address}</p>
            </li>
          )}
        </ul>
      )}
      {verify === "email" && <EmailOtpDialog email={values.email} onClose={() => setVerify(null)} />}
      {verify === "phone" && <PhoneOtpDialog phone={values.phone} onClose={() => setVerify(null)} />}
    </Panel>
  );
}