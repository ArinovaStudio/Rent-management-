"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Mail, Phone, Search, X } from "lucide-react";
import { initialsOf } from "./initials";
import type { TeamRow } from "./profile-parts";

function PersonCard({ r, role }: { r: TeamRow; role: string }) {
  return (
    <li className="flex min-w-0 gap-3 rounded-2xl bg-cream/50 p-3">
      <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream text-base font-medium text-primary">
        {r.photoPath
          ? <Image src={`/api/uploads/${r.photoPath}`} alt={r.name} fill sizes="56px" className="object-cover" />
          : initialsOf(r.name)}
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{r.name}</p>
        <p className="text-xs text-primary">{role} · {r.count} {r.count === 1 ? "property" : "properties"}</p>
        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground"><Mail className="h-3 w-3 shrink-0" /><span className="truncate">{r.email}</span></p>
        {r.phone && <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground"><Phone className="h-3 w-3 shrink-0" />{r.phone}</p>}
      </div>
    </li>
  );
}

export default function TeamViewAll({ managers, coOwners }: { managers: TeamRow[]; coOwners: TeamRow[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const match = (r: TeamRow) => !q.trim() || `${r.name} ${r.email} ${r.phone ?? ""}`.toLowerCase().includes(q.trim().toLowerCase());
  const close = () => { setOpen(false); setQ(""); };

  const group = (title: string, role: string, all: TeamRow[]) => {
    const rows = all.filter(match);
    return (
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{title} ({q.trim() ? `${rows.length} of ${all.length}` : all.length})</p>
        {rows.length === 0
          ? <p className="text-sm text-muted-foreground">{all.length === 0 ? "None yet." : "No match."}</p>
          : <ul className="grid gap-3 sm:grid-cols-2">{rows.map((r) => <PersonCard key={r.id} r={r} role={role} />)}</ul>}
      </div>
    );
  };

  const modal = (
    <div className="tw fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 text-foreground" role="dialog" aria-modal="true" aria-label="My team" onClick={close}>
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-background" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-cream p-5">
          <div>
            <h3 className="text-xl font-medium">My team</h3>
            <p className="text-sm text-muted-foreground">{managers.length} {managers.length === 1 ? "manager" : "managers"} · {coOwners.length} {coOwners.length === 1 ? "co-owner" : "co-owners"}</p>
          </div>
          <button type="button" onClick={close} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
          {group("Managers", "Manager", managers)}
          {group("Co-owners", "Co-owner", coOwners)}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-primary hover:underline">View all</button>
      {mounted && open && createPortal(modal, document.body)}
    </>
  );
}
