"use client";
import { useState } from "react";
import Image from "next/image";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { authFetch } from "@/lib/fetch-auth";
import PhotoPick from "@/components/PhotoPick";
import type { Member } from "@/lib/about-settings";
import { F } from "../../dashboard/properties/property-sections";
import { Shell } from "../../dashboard/properties/[id]/managers/person-dialogs";

const blank: Member = { name: "", role: "", city: "", since: "", bio: "", focus: "", email: "", linkedin: "", photo: "" };

// [key, label, example]
const FIELDS = [["name", "Name", "e.g. Zara Malik"], ["role", "Role", "e.g. Co-founder & CEO"], ["city", "Based in", "e.g. Bengaluru"], ["since", "Joined (year)", "e.g. 2019"], ["email", "Email", "e.g. zara@company.com"], ["linkedin", "LinkedIn link", "https://linkedin.com/in/..."], ["focus", "Focus (comma separated)", "e.g. Strategy, Partnerships"], ["bio", "Short bio", "What they do"]] as const;

const round = "flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-60";

function MemberDialog({ member, isNew, onClose, onSubmit }: { member: Member; isNew: boolean; onClose: () => void; onSubmit: (m: Member) => Promise<boolean> }) {
  const [photo, setPhoto] = useState(member.photo);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next: Member = { ...member, photo };
    for (const [k] of FIELDS) next[k] = String(fd.get(k) ?? "").trim();
    if (!next.name) return setError("Enter a name.");
    if (next.linkedin && !next.linkedin.startsWith("https://")) return setError("LinkedIn link must start with https://");

    setBusy(true); setError("");
    const file = fd.get("photo");
    if (file instanceof File && file.size > 0) {
      const body = new FormData(); body.append("file", file);
      const res = await authFetch("/api/admin/home/image", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setBusy(false); return setError(data.error ?? "Photo upload failed."); }
      next.photo = data.path;
    }
    const ok = await onSubmit(next);
    setBusy(false);
    if (ok) onClose();
  }

  return (
    <Shell
      title={isNew ? "Add team member" : "Edit team member"}
      subtitle="Shown on the public About page."
      onClose={onClose}
      footer={<>
        <button type="button" className="rounded-full bg-cream px-6 py-2.5 text-sm hover:bg-cream/70" onClick={onClose}>Cancel</button>
        <button type="submit" form="member-form" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-ink disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{isNew ? "Add member" : "Save changes"}</button>
      </>}
    >
      <form id="member-form" onSubmit={submit} className="min-h-0 flex-1 overflow-y-auto p-5">
        <div className="flex flex-col gap-5 lg:flex-row">
          <div className="grid min-w-0 flex-1 content-start gap-4 sm:grid-cols-2">
            {FIELDS.map(([k, label, ph]) => (
              <F key={k} label={label} req={k === "name"} wide={k === "focus" || k === "bio"}>
                {k === "bio"
                  ? <textarea className="field" name={k} rows={3} maxLength={300} defaultValue={member[k]} placeholder={ph} />
                  : <input className="field" name={k} type={k === "email" ? "email" : "text"} defaultValue={member[k]} placeholder={ph} required={k === "name"} />}
              </F>
            ))}
          </div>
          <div className="order-first lg:order-none lg:w-72 lg:shrink-0">
            <PhotoPick variant="tile" current={photo} />
            {photo && <button type="button" onClick={() => setPhoto("")} className="mt-2 text-xs text-destructive">Remove current photo</button>}
          </div>
        </div>
        {error && <p role="alert" className="mt-5 rounded-2xl bg-destructive/10 px-5 py-3 text-sm text-destructive">{error}</p>}
      </form>
    </Shell>
  );
}

// Team cards. Add, edit and delete are saved straight away.
export function TeamEditor({ team, onSave }: { team: Member[]; onSave: (team: Member[], done: string) => Promise<boolean> }) {
  const [editing, setEditing] = useState<number | null>(null); // -1 = new member
  const [busy, setBusy] = useState(false);

  async function remove(i: number) {
    if (!window.confirm(`Delete ${team[i].name} from the team?`)) return;
    setBusy(true);
    await onSave(team.filter((_, n) => n !== i), "Member deleted.");
    setBusy(false);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Team <span className="font-normal text-muted-foreground">({team.length})</span></h2>
        <button type="button" disabled={team.length >= 40} onClick={() => setEditing(-1)} className="flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:bg-ink disabled:opacity-40"><Plus className="h-4 w-4" />Add member</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m, i) => (
          <div key={i} className="flex min-w-0 flex-col gap-4 rounded-[1.75rem] bg-background p-3 pb-5 shadow-sm">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-cream">
              {m.photo
                ? <Image src={`/api/uploads/${m.photo}`} alt={m.name} fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw" className="object-cover" />
                : <span className="flex h-full w-full items-center justify-center text-6xl font-medium text-primary/60">{m.name.slice(0, 1).toUpperCase()}</span>}
            </div>
            <div className="space-y-3 px-2">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-base">{m.name}</p>
                <div className="flex shrink-0 gap-2">
                  <button type="button" disabled={busy} onClick={() => setEditing(i)} aria-label={`Edit ${m.name}`} title="Edit" className={`${round} bg-cream hover:bg-cream/70`}><Pencil className="h-4 w-4" /></button>
                  <button type="button" disabled={busy} onClick={() => remove(i)} aria-label={`Delete ${m.name}`} title="Delete" className={`${round} bg-destructive/10 text-destructive hover:bg-destructive/20`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="space-y-0.5 text-sm">
                <p className="font-semibold">{m.role}</p>
                <p className="truncate text-muted-foreground">{[m.city, m.email].filter(Boolean).join(" · ")}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {editing !== null && (
        <MemberDialog
          member={team[editing] ?? blank}
          isNew={editing === -1}
          onClose={() => setEditing(null)}
          onSubmit={(m) => onSave(editing === -1 ? [...team, m] : team.map((x, n) => (n === editing ? m : x)), editing === -1 ? "Member added." : "Member updated.")}
        />
      )}
    </section>
  );
}
