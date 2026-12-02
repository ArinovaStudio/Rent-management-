"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BedDouble, Building2, ClipboardList, DoorOpen, ImagePlus, Layers, Loader2, Megaphone, MapPin, X } from "lucide-react";
import { Panel } from "@/components/admin/AdminShell";
import { authFetch } from "@/lib/fetch-auth";
import { toast } from "@/lib/toast";
import { CATEGORIES, CATEGORY_LABEL, PRIORITIES, PRIORITY_LABEL } from "@/lib/issue-constants";
import { apiError } from "@/lib/api-error";

export type PropertyCard = { id: string; name: string; city: string; type: string; isPg: boolean; units: number; open: number };
type Floor = { key: string; label: string; count: number };
type Recipient = { id: string; name: string; label: string };
type Room = { id: string; label: string; floor: number | null; capacity: number; residents: { id: string; name: string }[] };

const SHADOW = "shadow-[0_1px_4px_rgba(0,0,0,0.06)]";
const MAX_PHOTOS = 3;
const MAX_MB = 5;
const lbl = "grid gap-1.5 text-sm";
const pill = (on: boolean) => `rounded-full px-4 py-1.5 text-sm transition-colors ${on ? "bg-primary text-primary-foreground" : "bg-cream hover:bg-cream/70"}`;
const req = <span className="text-destructive"> *</span>;

// One numbered block of the form. Done steps show their icon on green, the step in progress shows it on cream.
function Step({ icon: Icon, title, sub, done, children }: { icon: typeof Building2; title: string; sub?: string; done: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, []);
  return (
    <div ref={ref}>
      <Panel className={SHADOW}>
        <div className="flex items-start gap-3">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? "bg-primary text-primary-foreground" : "bg-cream text-primary"}`}><Icon className="h-4 w-4" /></span>
          <div className="min-w-0">
            <h2 className="text-lg font-medium leading-8">{title}</h2>
            {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
          </div>
        </div>
        <div className="mt-4">{children}</div>
      </Panel>
    </div>
  );
}

export default function NewIssueForm({ properties }: { properties: PropertyCard[] }) {
  const router = useRouter();
  const [pid, setPid] = useState("");
  const [floors, setFloors] = useState<Floor[] | null>(null);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [floorKey, setFloorKey] = useState("");
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState(false);

  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [allocationId, setAllocationId] = useState("");
  const [neededBy, setNeededBy] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const seq = useRef(0); // ignore answers of a click that has already been replaced by a newer one

  const property = properties.find((p) => p.id === pid);
  const noun = property?.isPg ? "room" : "unit";
  const floor = floors?.find((f) => f.key === floorKey);
  const room = rooms?.find((r) => r.id === roomId);
  const noFloors = floors !== null && floors.length === 0;
  const showFloors = !!pid && (floors === null || floors.length > 0);
  const showRooms = !!floorKey && floorKey !== "all";
  const showIssue = floorKey === "all" || !!roomId;
  const sendTo = recipients.find((r) => r.id === recipientId)?.id ?? recipients[0]?.id ?? "";

  const residents = useMemo(() => {
    const list = roomId ? (rooms ?? []).filter((r) => r.id === roomId) : rooms ?? [];
    return list.flatMap((r) => r.residents.map((x) => ({ ...x, room: r.label })));
  }, [rooms, roomId]);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  async function getJson(url: string) {
    const res = await authFetch(url);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Could not load. Try again.");
    return data;
  }

  async function loadRooms(id: string, key: string, mine: number) {
    try {
      const data = await getJson(`/api/properties/${id}/issue-options?floor=${encodeURIComponent(key)}`);
      if (mine === seq.current) setRooms(data.rooms);
    } catch (e) {
      if (mine === seq.current) { setRooms([]); setError(e instanceof Error ? e.message : "Could not load rooms."); }
    }
  }

  // Step 1 click: fetch the floors (and who the issue can go to)
  async function pickProperty(id: string) {
    if (id === pid) return;
    const mine = ++seq.current;
    setPid(id); setFloors(null); setRecipients([]); setFloorKey(""); setRooms(null); setRoomId(""); setAllocationId(""); setRecipientId(""); setError("");
    setLoading(true);
    try {
      const data = await getJson(`/api/properties/${id}/issue-options`);
      if (mine !== seq.current) return;
      setFloors(data.floors); setRecipients(data.recipients);
      if (data.floors.length === 0) { setFloorKey("all"); await loadRooms(id, "all", mine); } // nothing to pick: go straight to the issue
    } catch (e) {
      if (mine === seq.current) { setFloors([]); setError(e instanceof Error ? e.message : "Could not load."); }
    } finally {
      if (mine === seq.current) setLoading(false);
    }
  }

  // Step 2 click: fetch the rooms of that floor (or every resident, for "Whole property")
  async function pickFloor(key: string) {
    if (key === floorKey) return;
    const mine = ++seq.current;
    setFloorKey(key); setRooms(null); setRoomId(""); setAllocationId(""); setError("");
    await loadRooms(pid, key, mine);
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_PHOTOS) { setError(`Add up to ${MAX_PHOTOS} photos.`); break; }
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { setError(`${f.name}: only JPG, PNG or WebP.`); continue; }
      if (f.size > MAX_MB * 1024 * 1024) { setError(`${f.name}: larger than ${MAX_MB} MB.`); continue; }
      next.push(f);
    }
    setFiles(next);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !showIssue) return;
    if (!category) return setError("Choose a category.");
    if (!title.trim() || !description.trim()) return setError("Add a title and a description.");
    setError("");
    setBusy(true);
    const fd = new FormData();
    fd.set("category", category);
    fd.set("title", title);
    fd.set("description", description);
    fd.set("priority", priority);
    if (roomId) fd.set("roomId", roomId);
    if (allocationId) fd.set("allocationId", allocationId);
    if (neededBy) fd.set("neededBy", neededBy);
    if (recipients.length > 1) fd.set("recipientId", sendTo);
    files.forEach((f) => fd.append("photos", f));
    try {
      const res = await authFetch(`/api/properties/${pid}/issues`, { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(apiError(res, data));
        toast(data.error ?? "Could not raise the issue.", "error");
        return;
      }
      toast(`Issue raised · Ticket ${data.ticketCode ?? `#${data.ticketNo}`}`);
      router.push("/dashboard/issues");
      router.refresh();
    } catch {
      setError("Network problem. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const path = [property?.name, floor && floorKey !== "all" ? floor.label : floorKey === "all" && !noFloors ? "Whole property" : null, room?.label].filter(Boolean).join(" › ");
  const goesTo = recipients.find((r) => r.id === sendTo)?.name;

  if (properties.length === 0) {
    return <Panel className={SHADOW}><p className="text-sm text-muted-foreground">You are not assigned to any property yet, so there is nothing to raise an issue on.</p></Panel>;
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
        {/* 1. Property */}
        <Step icon={Building2} title="Which property?" sub="Pick any property you manage." done={!!pid}>
          <div className="grid gap-3 sm:grid-cols-2">
            {properties.map((p) => {
              const on = p.id === pid;
              const Icon = p.isPg ? BedDouble : Building2;
              return (
                <button key={p.id} type="button" aria-pressed={on} onClick={() => pickProperty(p.id)}
                  className={`flex items-center gap-3 rounded-3xl border p-4 text-left transition-colors ${on ? "border-primary bg-primary/5" : "border-foreground/10 hover:bg-cream/60"}`}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${on ? "bg-primary text-primary-foreground" : "bg-cream text-primary"}`}><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{p.name}</span>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{p.city}</span>
                    <span className="block text-xs text-muted-foreground">{p.type} · {p.units} {p.isPg ? (p.units === 1 ? "room" : "rooms") : (p.units === 1 ? "unit" : "units")} · {p.open} open</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Step>

        {/* 2. Floor */}
        {showFloors && (
          <Step icon={Layers} title="Which floor?" sub={`Or pick the whole property for anything that is not in one particular ${noun}, such as the lift or the gate.`} done={!!floorKey}>
            {floors === null ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading floors…</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {floors.map((f) => (
                  <button key={f.key} type="button" aria-pressed={floorKey === f.key} onClick={() => pickFloor(f.key)} className={`inline-flex items-center gap-2 ${pill(floorKey === f.key)}`}>
                    <Layers className="h-4 w-4" />{f.label}
                    <span className={`rounded-full px-1.5 text-xs ${floorKey === f.key ? "bg-white/20" : "bg-background"}`}>{f.count}</span>
                  </button>
                ))}
                <button type="button" aria-pressed={floorKey === "all"} onClick={() => pickFloor("all")} className={`inline-flex items-center gap-2 ${pill(floorKey === "all")}`}>
                  <Building2 className="h-4 w-4" />Whole property
                </button>
              </div>
            )}
          </Step>
        )}

        {/* 3. Room */}
        {showRooms && (
          <Step icon={DoorOpen} title={`Which ${noun} on ${floor?.label.toLowerCase() ?? "this floor"}?`} sub={`Choose the specific ${noun} the issue is about.`} done={!!roomId}>
            {rooms === null ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading {noun}s…</p>
            ) : rooms.length === 0 ? (
              <p className="text-sm text-muted-foreground">No {noun}s found on this floor.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {rooms.map((r) => {
                  const on = r.id === roomId;
                  return (
                    <button key={r.id} type="button" aria-pressed={on} onClick={() => { setRoomId(r.id); setAllocationId(""); }}
                      className={`rounded-2xl border px-4 py-3 text-left transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/10 hover:bg-cream/60"}`}>
                      <span className="flex items-center gap-2 font-medium"><DoorOpen className="h-4 w-4" />{r.label}</span>
                      <span className={`block text-xs ${on ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{r.residents.length}/{r.capacity} residents{r.capacity > 1 ? " · shared" : ""}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </Step>
        )}

        {/* 4. The issue */}
        {showIssue && (
          <Step icon={ClipboardList} title="What's the issue?" done={false}>
            <div className="space-y-5">
              <div className={lbl}>
                <span className="font-medium">Category{req}</span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={pill(category === c)}>{CATEGORY_LABEL[c]}</button>)}
                </div>
              </div>

              <label className={lbl}><span className="font-medium">Title{req}</span>
                <input className="field" value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} placeholder="Short summary, e.g. Water leak in bathroom" />
              </label>
              <label className={lbl}><span className="font-medium">Description{req}</span>
                <textarea className="field" rows={4} value={description} maxLength={4000} onChange={(e) => setDescription(e.target.value)} placeholder="What happened, since when, anything the owner should know" />
              </label>

              <div className={lbl}>
                <span className="font-medium">Priority</span>
                <div className="flex flex-wrap gap-2">
                  {PRIORITIES.map((p) => (
                    <button key={p} type="button" aria-pressed={priority === p} onClick={() => setPriority(p)}
                      className={`rounded-full px-4 py-1.5 text-sm transition-colors ${priority === p ? (p === "URGENT" || p === "HIGH" ? "bg-destructive text-white" : "bg-primary text-primary-foreground") : "bg-cream hover:bg-cream/70"}`}>
                      {PRIORITY_LABEL[p]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={lbl}><span className="font-medium">Resident affected (optional)</span>
                  <select className="field" value={allocationId} onChange={(e) => setAllocationId(e.target.value)} disabled={residents.length === 0}>
                    <option value="">{residents.length === 0 ? `No residents in this ${roomId ? noun : "property"}` : "None"}</option>
                    {residents.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.room}</option>)}
                  </select>
                </label>
                <label className={lbl}><span className="font-medium">Needed by (optional)</span>
                  <input className="field" type="date" min={new Date().toISOString().slice(0, 10)} value={neededBy} onChange={(e) => setNeededBy(e.target.value)} />
                </label>
              </div>

              {recipients.length > 1 && (
                <div className={lbl}>
                  <span className="font-medium">Send this issue to{req}</span>
                  <div className="flex flex-wrap gap-2">
                    {recipients.map((r) => <button key={r.id} type="button" aria-pressed={sendTo === r.id} onClick={() => setRecipientId(r.id)} className={pill(sendTo === r.id)}>{r.label} · {r.name}</button>)}
                  </div>
                </div>
              )}

              <div className={lbl}>
                <span className="font-medium">Photos (optional, up to {MAX_PHOTOS})</span>
                <div className="flex flex-wrap gap-2">
                  {previews.map((src, i) => (
                    <div key={src} className="relative h-20 w-24 overflow-hidden rounded-xl bg-cream">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-cover" />
                      <button type="button" aria-label="Remove photo" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                  {files.length < MAX_PHOTOS && (
                    <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-primary/40 text-xs text-muted-foreground hover:bg-cream">
                      <ImagePlus className="h-5 w-5" />Add
                      <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </Step>
        )}
      </div>

      {/* Stays in view while the manager scrolls the form */}
      <aside className="lg:sticky lg:top-24">
        <Panel className={SHADOW}>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Raising for</p>
          {property ? (
            <div className="mt-3 space-y-2 text-sm">
              <p className="flex items-start gap-2 font-medium"><Building2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><span className="min-w-0 break-words">{path}</span></p>
              {goesTo && <p className="flex items-center gap-2 text-muted-foreground"><Megaphone className="h-4 w-4 shrink-0" />Goes to {goesTo}</p>}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Pick a property to start.</p>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={busy || !showIssue} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-primary-foreground hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? "Raising issue…" : "Raise issue"}
          </button>
        </Panel>
      </aside>
    </form>
  );
}