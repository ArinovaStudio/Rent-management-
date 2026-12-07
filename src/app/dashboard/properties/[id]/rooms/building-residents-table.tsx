"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Pencil, Search } from "lucide-react";
import { authFetch } from "@/lib/fetch-auth";
import { useSoftRefresh } from "@/lib/use-soft-refresh";
import AllocationActions from "./allocation-actions";
import SharedPersons, { type SharedPerson } from "./shared-persons";
import BuildingHistory from "./building-history";

// One row per flat (vacant flats too). `tenant` is the main tenant, null when nobody lives there.
export type BuildingUnitRow = {
  roomId: string; flat: string; floor: number; bhk: number | null; active: boolean; listRent: number;
  shareable: boolean;  // roomType SHAREABLE (label)
  canToggle: boolean;  // availability (Vacant / Non vacant) can be switched by admin / manager
  vacant: boolean;     // availability for new residents
  people: number;
  tenant: { id: string; name: string; phone: string; email: string | null; rent: number; moveIn: string; docIds: string[]; residentUrl: string } | null;
  shared: SharedPerson[];
};

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const mono = "font-mono tabular-nums";
const green = "transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"; // native green hover for every pill button
type Occ = "all" | "occupied" | "vacant";

export default function BuildingResidentsTable({ floors, rows, propertyId, historyCounts, flats, canEditStatus }: {
  floors: number[]; rows: BuildingUnitRow[]; propertyId: string; historyCounts: Record<number, number>; flats: { id: string; label: string; floor: number }[]; canEditStatus: boolean;
}) {
  const refresh = useSoftRefresh();
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [occ, setOcc] = useState<Occ>("all");
  const [docsOpen, setDocsOpen] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<number>>(() => {
    const first = floors.find((f) => rows.some((r) => r.floor === f && r.tenant)) ?? floors[0];
    return new Set(first === undefined ? [] : [first]);
  });

  // Only shared flats can be switched; a single flat is Non vacant while it is rented.
  async function setVacant(roomId: string, vacant: boolean) {
    setSaving(true);
    setError("");
    const res = await authFetch(`/api/properties/${propertyId}/vacancy`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roomId, vacant }) });
    const body = await res.json().catch(() => ({}));
    setSaving(false);
    setEditing(null);
    if (!res.ok) return setError(body.error ?? "Could not change availability.");
    refresh();
  }

  const needle = q.trim().toLowerCase();
  const filtering = needle !== "" || occ !== "all";
  const match = (r: BuildingUnitRow) => {
    if (occ === "occupied" && !r.tenant) return false;
    if (occ === "vacant" && (r.tenant || !r.active)) return false;
    if (!needle) return true;
    const digits = needle.replace(/\s/g, "");
    return r.flat.toLowerCase().includes(needle)
      || (!!r.tenant && (r.tenant.name.toLowerCase().includes(needle) || r.tenant.phone.replace(/\s/g, "").includes(digits)));
  };

  const groups = useMemo(() => floors
    .map((f) => {
      const all = rows.filter((r) => r.floor === f);
      return { floor: f, all, list: all.filter(match) };
    })
    .filter((g) => g.all.length > 0 && (!filtering || g.list.length > 0)),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [floors, rows, needle, occ]);

  // While searching / filtering, open every floor that has a match
  useEffect(() => {
    if (filtering) setOpen(new Set(groups.map((g) => g.floor)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needle, occ]);

  const allOpen = groups.length > 0 && groups.every((g) => open.has(g.floor));
  const toggleFloor = (f: number) => setOpen((prev) => { const n = new Set(prev); if (n.has(f)) n.delete(f); else n.add(f); return n; });
  const jump = (f: number) => {
    setOpen((prev) => new Set(prev).add(f));
    setTimeout(() => document.getElementById(`floor-${f}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const pillBase = "rounded-full border px-3 py-1 text-xs transition-colors";
  const th = "px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground";

  return (
    <div id="building-residents-list" className="scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold">Building Residents</h2>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tenant, unit or phone"
              aria-label="Search residents" className="w-64 rounded-full border border-foreground/15 bg-background py-2 pl-9 pr-4 text-sm outline-none focus:border-primary"
            />
          </div>
          <div className="flex gap-1.5" role="group" aria-label="Occupancy filter">
            {([["all", "All"], ["occupied", "Occupied"], ["vacant", "Vacant"]] as [Occ, string][]).map(([k, label]) => (
              <button key={k} type="button" onClick={() => setOcc(k)} aria-pressed={occ === k} className={`${pillBase} ${occ === k ? "border-primary bg-primary text-primary-foreground" : `border-foreground/15 ${green}`}`}>{label}</button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {groups.length > 1 && (
            <div className="flex flex-wrap gap-1.5" aria-label="Jump to floor">
              <button type="button" onClick={() => document.getElementById("building-residents-list")?.scrollIntoView({ behavior: "smooth", block: "start" })} className={`${pillBase} border-foreground/15 ${green}`}>All</button>
              {groups.map((g) => (
                <button key={g.floor} type="button" onClick={() => jump(g.floor)} className={`${pillBase} border-foreground/15 ${green}`}>F{g.floor}</button>
              ))}
            </div>
          )}
          <button
            type="button" disabled={groups.length === 0}
            onClick={() => setOpen(allOpen ? new Set() : new Set(groups.map((g) => g.floor)))}
            className={`rounded-full border border-foreground/15 px-4 py-1.5 text-xs disabled:opacity-40 ${green}`}
          >{allOpen ? "Collapse All" : "Expand All"}</button>
        </div>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-4 space-y-3">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">No flats yet.</p>}
        {rows.length > 0 && groups.length === 0 && <p className="text-sm text-muted-foreground">No flats match your search.</p>}
        {groups.map((g) => {
          const isOpen = open.has(g.floor);
          const live = g.all.filter((r) => r.active || r.tenant);
          const occupied = g.all.filter((r) => r.tenant).length;
          const floorRent = g.all.reduce((s, r) => s + (r.tenant?.rent ?? 0), 0);
          return (
            <section key={g.floor} id={`floor-${g.floor}`} className="scroll-mt-24 overflow-hidden rounded-xl border border-foreground/10">
              <div className="flex h-11 items-center bg-cream">
                <button
                  type="button" onClick={() => toggleFloor(g.floor)} aria-expanded={isOpen}
                  className="flex h-full min-w-0 flex-1 items-center justify-between gap-3 px-4 text-left hover:bg-cream/60"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <ChevronRight className={`h-4 w-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    Floor {g.floor}
                  </span>
                  <span className={`text-xs text-muted-foreground ${mono}`}>{occupied}/{live.length} occupied · {inr(floorRent)}/mo</span>
                </button>
                <div className="shrink-0 pr-3">
                  <BuildingHistory compact propertyId={propertyId} count={historyCounts[g.floor] ?? 0} floor={g.floor} flats={flats.filter((f) => f.floor === g.floor)} />
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-foreground/10">
                  {g.list.length === 0 ? (
                    <p className="px-4 pb-4 text-sm text-muted-foreground">No flats match on this floor.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1000px] table-fixed text-left text-sm">
                        <colgroup>
                          <col style={{ width: "14%" }} /><col style={{ width: "21%" }} /><col style={{ width: "20%" }} />
                          <col style={{ width: "11%" }} /><col style={{ width: "13%" }} /><col style={{ width: "21%" }} />
                        </colgroup>
                        <thead>
                          <tr className="border-t border-cream">
                            <th className={th}>Unit</th><th className={th}>Primary Tenant</th><th className={th}>Contact</th>
                            <th className={th}>Rent</th><th className={th}>Move-in &amp; Docs</th><th className={`${th} text-right`}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {g.list.map((r) => {
                            const t = r.tenant;
                            const unitCell = (
                              <td className="px-4 py-2.5">
                                <span className="block font-semibold">{r.flat}</span>
                                <span className="block text-xs text-muted-foreground">
                                  {r.bhk ? `${r.bhk} BHK · ` : ""}{r.shareable ? "Shareable" : "Single"}
                                </span>
                              </td>
                            );
                            // Empty flat: one compact row, no empty cells
                            if (!t) return (
                              <tr key={r.roomId} className="border-t border-cream bg-cream/30 align-middle">
                                {unitCell}
                                <td className="px-4 py-2.5">
                                  <span className={`rounded-full px-3 py-0.5 text-xs ${r.active ? "bg-green-100 text-green-700" : "bg-cream text-muted-foreground"}`}>{r.active ? "Vacant" : "Inactive"}</span>
                                </td>
                                <td colSpan={4} className="px-4 py-2.5 text-xs text-muted-foreground">
                                  {r.active ? <>No tenant yet · Listed rent <span className={mono}>{inr(r.listRent)}/mo</span></> : "Not open for allocation"}
                                </td>
                              </tr>
                            );
                            return (
                              <tr key={r.roomId} className="border-t border-cream align-top hover:bg-cream/30">
                                <td className="px-4 py-3">
                                  <span className="block font-semibold">{r.flat}</span>
                                  <span className="block text-xs text-muted-foreground">
                                    {r.bhk ? `${r.bhk} BHK · ` : ""}{r.shareable ? "Shareable" : "Single"}{t ? ` · ${r.people} ${r.people === 1 ? "person" : "people"}` : ""}
                                  </span>
                                </td>

                                <td className="px-4 py-3">
                                  {t ? (
                                    <>
                                      <span className="block font-medium">
                                        {t.name} <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-normal text-primary">Main tenant</span>
                                      </span>
                                      <span className="mt-1.5 block">
                                        {editing === r.roomId ? (
                                          <select autoFocus disabled={saving} defaultValue={r.vacant ? "vacant" : "non"} onBlur={() => setEditing(null)} onChange={(e) => setVacant(r.roomId, e.target.value === "vacant")} className="rounded-full bg-background px-3 py-1 text-xs ring-1 ring-foreground/15">
                                            <option value="vacant">Vacant</option>
                                            <option value="non">Non vacant</option>
                                          </select>
                                        ) : (
                                          <span className="inline-flex items-center gap-1.5">
                                            <span className={`rounded-full px-3 py-0.5 text-xs ${r.vacant ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{r.vacant ? "Vacant" : "Non vacant"}</span>
                                            {canEditStatus && r.canToggle && (
                                              <button type="button" aria-label={`Change availability of ${r.flat}`} title="Change availability" onClick={() => setEditing(r.roomId)} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-primary/10 hover:text-primary"><Pencil className="h-3 w-3" /></button>
                                            )}
                                          </span>
                                        )}
                                      </span>
                                    </>
                                  ) : (
                                    <span className="text-muted-foreground">{r.active ? "Vacant" : "Inactive"}</span>
                                  )}
                                </td>

                                <td className="px-4 py-3">
                                  {t ? (
                                    <>
                                      <span className={`block ${mono}`}>{t.phone}</span>
                                      {t.email && <span className="block truncate text-xs text-muted-foreground">{t.email}</span>}
                                    </>
                                  ) : <span className="text-muted-foreground">—</span>}
                                </td>

                                <td className={`px-4 py-3 ${mono}`}>{t ? `${inr(t.rent)}/mo` : <span className="text-muted-foreground">—</span>}</td>

                                <td className="px-4 py-3">
                                  {t ? (
                                    <>
                                      <span className="block">{t.moveIn}</span>
                                      {t.docIds.length === 0 ? (
                                        <span className="block text-xs text-muted-foreground">0 doc(s)</span>
                                      ) : t.docIds.length === 1 ? (
                                        <a href={`/api/properties/${propertyId}/documents/${t.docIds[0]}`} target="_blank" rel="noopener noreferrer" className="block text-xs text-primary underline-offset-2 hover:underline">1 doc(s)</a>
                                      ) : (
                                        <>
                                          <button type="button" onClick={() => setDocsOpen(docsOpen === t.id ? null : t.id)} className="block text-xs text-primary underline-offset-2 hover:underline">{t.docIds.length} doc(s)</button>
                                          {docsOpen === t.id && (
                                            <span className="mt-1 flex flex-wrap gap-1">
                                              {t.docIds.map((d, i) => (
                                                <a key={d} href={`/api/properties/${propertyId}/documents/${d}`} target="_blank" rel="noopener noreferrer" className={`rounded-full border border-foreground/15 px-2 py-0.5 text-xs ${green}`}>View {i + 1}</a>
                                              ))}
                                            </span>
                                          )}
                                        </>
                                      )}
                                    </>
                                  ) : <span className="text-muted-foreground">—</span>}
                                </td>

                                <td className="px-3 py-3">
                                  {t && (
                                    <div className="flex flex-col items-end gap-1.5">
                                      <AllocationActions compact allocationId={t.id} residentUrl={t.residentUrl} />
                                      {r.shared.length > 0 && <SharedPersons compact flat={r.flat} persons={r.shared} />}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}