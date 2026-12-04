"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, KeyRound, MoreHorizontal, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import Dialog from "./profile-dialog";
import { initialsOf } from "./initials";
import { PasswordPanel } from "./profile-forms";
import { EmailOtpDialog } from "./verify-dialogs";
import { Field, ReverifyNote, useProfileSave, type ProfileValues } from "./profile-save";

const ghost = "rounded-full bg-cream px-5 py-2 text-sm font-medium hover:bg-cream/70 disabled:opacity-60";
const solid = "rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground hover:bg-ink disabled:opacity-60";

type Chip = { label: string; good?: boolean; shield?: boolean };

function Avatar({ name, photoPath, preview, size }: { name: string; photoPath: string | null; preview?: string | null; size: number }) {
  const cls = "shrink-0 rounded-full object-cover";
  if (preview) return <img src={preview} alt="" width={size} height={size} className={cls} style={{ width: size, height: size }} />;
  if (photoPath) return <Image src={`/api/uploads/${photoPath}`} alt={name} width={size} height={size} className={cls} style={{ width: size, height: size }} />;
  return <span className="flex shrink-0 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground" style={{ width: size, height: size, fontSize: size / 3 }}>{initialsOf(name)}</span>;
}

function EditDialog({ values, photoPath, hasProfile, memberSince, onClose }: { values: ProfileValues; photoPath: string | null; hasProfile: boolean; memberSince: string; onClose: () => void }) {
  const f = useProfileSave(values);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const pick = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const keys = hasProfile ? (Object.keys(values) as (keyof ProfileValues)[]) : (["name", "email"] as (keyof ProfileValues)[]);
  // async function save() { if (await f.save(keys, photo)) onClose(); }
  async function save() { if (await f.save(keys, photo, removePhoto)) onClose(); }
  const hasPhoto = !!preview || (!!photoPath && !removePhoto);
  function clearPhoto() { setPhoto(null); setPreview(null); setRemovePhoto(true); if (pick.current) pick.current.value = ""; }
  const text = (k: keyof ProfileValues, extra?: { inputMode?: "numeric" | "tel"; placeholder?: string }) => <input className="field" {...f.bind(k)} {...extra} />;

  return (
    <Dialog
      title="Edit profile"
      subtitle="Update how you appear to your team and residents."
      onClose={onClose}
      footer={<><button type="button" className={ghost} disabled={f.busy} onClick={onClose}>Cancel</button><button type="button" className={solid} disabled={f.busy} onClick={save}>{f.busy ? "Saving…" : "Save changes"}</button></>}
    >
      {hasProfile && (
        <div className="flex items-center gap-4">
          <Avatar name={values.name} photoPath={removePhoto ? null : photoPath} preview={preview} size={72} />
          <div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`${ghost} inline-flex items-center gap-2`} onClick={() => pick.current?.click()}><Camera className="h-4 w-4" />Change photo</button>
              {hasPhoto && <button type="button" className={`${ghost} inline-flex items-center gap-2 text-destructive`} onClick={clearPhoto}><Trash2 className="h-4 w-4" />Remove photo</button>}
            </div>
            {/* old input kept below (commented): onChange did not reset removePhoto
            <input ref={pick} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { const file = e.target.files?.[0] ?? null; setPhoto(file); setPreview(file ? URL.createObjectURL(file) : null); }} /> */}
            <input ref={pick} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { const file = e.target.files?.[0] ?? null; setPhoto(file); setPreview(file ? URL.createObjectURL(file) : null); if (file) setRemovePhoto(false); }} />
            {f.errors.photo && <p role="alert" className="mt-1 text-xs text-destructive">{f.errors.photo}</p>}
          </div>
        </div>
      )}
      <Field label="Full name" error={f.errors.name}>{text("name")}</Field>
      <Field label="Email" error={f.errors.email}>{text("email")}</Field>
      {hasProfile && (
        <>
          <Field label="Mobile number" error={f.errors.phone}>{text("phone", { inputMode: "tel", placeholder: "e.g. 9876543210" })}</Field>
          <Field label="Address line 1" error={f.errors.addressLine1}>{text("addressLine1")}</Field>
          <Field label="Address line 2 (optional)" error={f.errors.addressLine2}>{text("addressLine2")}</Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="City" error={f.errors.city}>{text("city")}</Field>
            <Field label="State" error={f.errors.state}>{text("state")}</Field>
          </div>
          <Field label="PIN code" error={f.errors.postalCode}>{text("postalCode", { inputMode: "numeric" })}</Field>
        </>
      )}
      <div className="flex justify-between text-sm"><span className="text-muted-foreground">Member since</span><span className="font-medium">{memberSince}</span></div>
      <ReverifyNote email={f.emailChanged} phone={f.phoneChanged} />
      {f.formError && <p role="alert" className="text-sm text-destructive">{f.formError}</p>}
    </Dialog>
  );
}

export default function ProfileHeader({ values, photoPath, chips, memberSince, hasProfile, createdByAdmin, hasPassword, needsEmailVerify }: {
  needsEmailVerify: boolean; values: ProfileValues; photoPath: string | null; chips: Chip[]; memberSince: string; hasProfile: boolean; createdByAdmin: boolean; hasPassword: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const [dialog, setDialog] = useState<null | "edit" | "password" | "verify">(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", off); document.removeEventListener("keydown", esc); };
  }, [menu]);

  const go = (d: "edit" | "password") => { setMenu(false); setDialog(d); };
  const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-cream";

  return (
    <div className="rounded-[1.75rem] bg-background shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <div className="h-10 rounded-t-[1.75rem] bg-gradient-to-r from-primary to-primary/70" />

      <div className="mt-5 flex flex-wrap items-start gap-4 px-6 pb-6">
        <div className="rounded-full border-4 border-background"><Avatar name={values.name} photoPath={photoPath} size={96} /></div>
        <div className="min-w-0 flex-1 pt-2">
          <h1 className="truncate text-3xl font-medium tracking-tight">{values.name}</h1>
          <p className="truncate text-muted-foreground">{values.email}</p>
          {needsEmailVerify && <button type="button" onClick={() => setDialog("verify")} className="text-sm text-primary hover:underline">Verify account</button>}
          <div className="mt-2 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span key={c.label} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${c.good ? "bg-primary/10 text-primary" : "bg-cream"}`}>
                {c.shield && <ShieldCheck className="h-3.5 w-3.5" />}{c.label}
              </span>
            ))}
          </div>
        </div>
        <div className="pt-2 text-right text-sm flex flex-col items-end">
          <div ref={box} className="relative self-end">
            <button type="button" aria-label="More options" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-foreground hover:bg-cream/70"><MoreHorizontal className="h-5 w-5" /></button>
            {menu && (
              <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-52 rounded-2xl bg-background p-2 shadow-lg ring-1 ring-black/10">
                <button type="button" role="menuitem" className={item} onClick={() => go("edit")}><Pencil className="h-4 w-4" />Edit</button>
                <button type="button" role="menuitem" className={item} onClick={() => go("password")}><KeyRound className="h-4 w-4" />Update Password</button>
              </div>
            )}
          </div>
          <p className="mt-5 text-muted-foreground">Member since</p>
          <p className="font-medium">{memberSince}</p>
        </div>
      </div>

      {dialog === "edit" && <EditDialog values={values} photoPath={photoPath} hasProfile={hasProfile} memberSince={memberSince} onClose={() => setDialog(null)} />}
      {dialog === "verify" && <EmailOtpDialog email={values.email} onClose={() => setDialog(null)} />}
      {dialog === "password" && (
        <Dialog title="Update Password" onClose={() => setDialog(null)}>
          <PasswordPanel createdByAdmin={createdByAdmin} hasPassword={hasPassword} email={values.email} onDone={() => setDialog(null)} />
        </Dialog>
      )}
    </div>
  );
}