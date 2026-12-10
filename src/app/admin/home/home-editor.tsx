"use client";
import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "@/lib/toast";
import { Panel } from "@/components/admin/AdminShell";
import { SECTION_LABEL, TYPE_KEYS, TYPE_LABEL, type HomeSettings, type SectionKey, type TypeKey } from "@/lib/home-settings";

type T = { id: string; quote: string; name: string; role: string; audience: "SEEKERS" | "OWNERS"; isActive: boolean; sortOrder: number };
type Prop = { id: string; name: string; city: string };

const input = "w-full rounded-2xl bg-secondary px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";
const TABS = [["hero", "Hero & banner"], ["sections", "Sections"], ["popular", "Popular"], ["cities", "Cities & types"], ["testimonials", "Testimonials"]] as const;
type Tab = (typeof TABS)[number][0];

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-medium">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}</label>;
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-secondary/60 px-4 py-3 text-sm">
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-primary" : "bg-border"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}

// One photo slot: shows the current photo (or says the built-in one is used), upload and "use default".
export function PhotoSlot({ label, value, onChange, empty = "Built-in photo", clear = "Use default" }: { label: string; value: string; onChange: (path: string) => void; empty?: string; clear?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch("/api/admin/home/image", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return toast(data.error ?? "Upload failed.", "error");
    onChange(data.path);
  }
  return (
    <div className="rounded-2xl bg-secondary/60 p-3">
      <div className="grid h-28 place-items-center overflow-hidden rounded-xl bg-background text-xs text-muted-foreground">
        {value ? <img src={`/api/uploads/${value}`} alt="" className="h-full w-full object-cover" /> : empty}
      </div>
      <p className="mt-2 text-sm font-medium">{label}</p>
      <div className="mt-2 flex gap-2">
        <button type="button" disabled={busy} onClick={() => ref.current?.click()} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-xs font-medium">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}Upload
        </button>
        {value && <button type="button" onClick={() => onChange("")} className="rounded-full bg-background px-3 py-1.5 text-xs font-medium">{clear}</button>}
      </div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}

export function HomeEditor({ initial, testimonials, properties }: { initial: HomeSettings; testimonials: T[]; properties: Prop[] }) {
  const router = useRouter();
  const [s, setS] = useState<HomeSettings>(initial);
  const [tab, setTab] = useState<Tab>("hero");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [q, setQ] = useState("");
  const [cityText, setCityText] = useState("");

  const set = (fn: (d: HomeSettings) => void) => { setS((p) => { const d = structuredClone(p); fn(d); return d; }); setDirty(true); };

  async function save() {
    setSaving(true);
    const res = await fetch("/api/admin/home", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return toast(data.error ?? "Could not save.", "error");
    setS(data.settings); setDirty(false);
    toast("Home page updated.");
  }

  const pickable = properties.filter((p) => !q || `${p.name} ${p.city}`.toLowerCase().includes(q.toLowerCase()));
  const byId = new Map(properties.map((p) => [p.id, p]));

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === k ? "bg-primary text-primary-foreground" : "bg-background"}`}>{l}</button>)}
      </div>

      {tab === "hero" && (
        <>
          <Panel className="space-y-4">
            <h2 className="text-lg font-medium">Top banner</h2>
            <Switch checked={s.banner.enabled} onChange={(v) => set((d) => { d.banner.enabled = v; })} label="Show a banner at the top of the home page" />
            {s.banner.enabled && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2"><Field label="Message" hint={`${s.banner.text.length}/160`}><input className={input} maxLength={160} value={s.banner.text} onChange={(e) => set((d) => { d.banner.text = e.target.value; })} /></Field></div>
                <Field label="Link text (optional)"><input className={input} maxLength={30} value={s.banner.linkLabel} onChange={(e) => set((d) => { d.banner.linkLabel = e.target.value; })} /></Field>
                <Field label="Link address (optional)" hint="Start with / for this site, or https://"><input className={input} value={s.banner.linkHref} onChange={(e) => set((d) => { d.banner.linkHref = e.target.value; })} /></Field>
              </div>
            )}
          </Panel>
          <Panel className="space-y-4">
            <h2 className="text-lg font-medium">Hero (for people looking for a home)</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Small heading above"><input className={input} maxLength={40} value={s.hero.eyebrow} onChange={(e) => set((d) => { d.hero.eyebrow = e.target.value; })} /></Field>
              <Field label="Headline"><input className={input} maxLength={90} value={s.hero.headline} onChange={(e) => set((d) => { d.hero.headline = e.target.value; })} /></Field>
              <div className="md:col-span-2"><Field label="Text under the headline"><input className={input} maxLength={160} value={s.hero.subtext} onChange={(e) => set((d) => { d.hero.subtext = e.target.value; })} /></Field></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {(["Large photo", "Top right photo", "Bottom right photo"] as const).map((l, i) => (
                <PhotoSlot key={l} label={l} value={s.hero.images[i]} onChange={(p) => set((d) => { d.hero.images[i] = p; })} />
              ))}
            </div>
          </Panel>
          <Panel className="space-y-4">
            <h2 className="text-lg font-medium">Bottom call-to-action</h2>
            <Field label="Heading"><input className={input} maxLength={80} value={s.cta.title} onChange={(e) => set((d) => { d.cta.title = e.target.value; })} /></Field>
          </Panel>
        </>
      )}

      {tab === "sections" && (
        <Panel className="space-y-3">
          <h2 className="text-lg font-medium">Sections on the home page</h2>
          <p className="text-sm text-muted-foreground">Switch off what you do not want visitors to see.</p>
          {(Object.keys(SECTION_LABEL) as SectionKey[]).map((k) => <Switch key={k} checked={s.sections[k]} onChange={(v) => set((d) => { d.sections[k] = v; })} label={SECTION_LABEL[k]} />)}
        </Panel>
      )}

      {tab === "popular" && (
        <Panel className="space-y-4">
          <h2 className="text-lg font-medium">Popular properties</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Section title"><input className={input} maxLength={50} value={s.popular.title} onChange={(e) => set((d) => { d.popular.title = e.target.value; })} /></Field>
            <Field label="Which properties">
              <select className={input} value={s.popular.mode} onChange={(e) => set((d) => { d.popular.mode = e.target.value as HomeSettings["popular"]["mode"]; })}>
                <option value="views">Most viewed</option>
                <option value="manual">I pick them</option>
                <option value="newest">Newest first</option>
              </select>
            </Field>
            <Field label="How many to show" hint="3 to 12"><input type="number" min={3} max={12} className={input} value={s.popular.count} onChange={(e) => set((d) => { d.popular.count = Number(e.target.value); })} /></Field>
          </div>
          {s.popular.mode === "manual" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-1.5 text-sm font-medium">Chosen ({s.popular.ids.length}) — shown in this order</p>
                <ul className="space-y-2">
                  {s.popular.ids.length === 0 && <li className="rounded-2xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">Nothing chosen yet. The section stays empty until you pick properties.</li>}
                  {s.popular.ids.map((id, i) => (
                    <li key={id} className="flex items-center gap-2 rounded-2xl bg-secondary/60 px-3 py-2 text-sm">
                      <span className="min-w-0 flex-1 truncate">{byId.get(id)?.name ?? "Property no longer live"}<span className="text-muted-foreground"> · {byId.get(id)?.city}</span></span>
                      <button type="button" disabled={i === 0} onClick={() => set((d) => { [d.popular.ids[i - 1], d.popular.ids[i]] = [d.popular.ids[i], d.popular.ids[i - 1]]; })} className="px-1.5 disabled:opacity-30" aria-label="Move up">↑</button>
                      <button type="button" onClick={() => set((d) => { d.popular.ids.splice(i, 1); })} aria-label="Remove"><X className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-1.5 text-sm font-medium">Add a property</p>
                <input className={input} placeholder="Search by name or city" value={q} onChange={(e) => setQ(e.target.value)} />
                <ul className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                  {pickable.map((p) => {
                    const on = s.popular.ids.includes(p.id);
                    return (
                      <li key={p.id}>
                        <button type="button" disabled={on || s.popular.ids.length >= 12} onClick={() => set((d) => { d.popular.ids.push(p.id); })} className="flex w-full items-center justify-between gap-2 rounded-2xl bg-secondary/60 px-3 py-2 text-left text-sm disabled:opacity-40">
                          <span className="min-w-0 truncate">{p.name}<span className="text-muted-foreground"> · {p.city}</span></span>{!on && <Plus className="h-4 w-4 shrink-0" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
          {s.popular.mode === "views" && <p className="text-sm text-muted-foreground">Uses the number of times each property page was opened (once per visitor per day). Staff views are not counted.</p>}
        </Panel>
      )}

      {tab === "cities" && (
        <>
          <Panel className="space-y-4">
            <h2 className="text-lg font-medium">City shortcuts under the search box</h2>
            <Field label="Which cities">
              <select className={input} value={s.cities.mode} onChange={(e) => set((d) => { d.cities.mode = e.target.value as "auto" | "manual"; })}>
                <option value="auto">Automatic — cities with the most live properties</option>
                <option value="manual">I choose</option>
              </select>
            </Field>
            {s.cities.mode === "manual" && (
              <div>
                <div className="flex flex-wrap gap-2">
                  {s.cities.list.map((c, i) => <span key={c} className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm">{c}<button type="button" aria-label={`Remove ${c}`} onClick={() => set((d) => { d.cities.list.splice(i, 1); })}><X className="h-3.5 w-3.5" /></button></span>)}
                </div>
                <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const c = cityText.trim(); if (c && s.cities.list.length < 8 && !s.cities.list.includes(c)) set((d) => { d.cities.list.push(c); }); setCityText(""); }}>
                  <input className={input} placeholder="Type a city and press Add (up to 8)" value={cityText} onChange={(e) => setCityText(e.target.value)} />
                  <button className="rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">Add</button>
                </form>
              </div>
            )}
          </Panel>
          <Panel className="space-y-4">
            <h2 className="text-lg font-medium">Property type tiles</h2>
            <p className="text-sm text-muted-foreground">Listing counts on the tiles are real. A type with no live property is hidden automatically.</p>
            <div className="grid gap-4 md:grid-cols-3">
              {TYPE_KEYS.map((k: TypeKey) => (
                <div key={k} className="space-y-3">
                  <Switch checked={s.types[k].show} onChange={(v) => set((d) => { d.types[k].show = v; })} label={TYPE_LABEL[k]} />
                  <PhotoSlot label="Tile photo" value={s.types[k].image} onChange={(p) => set((d) => { d.types[k].image = p; })} />
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}

      {tab === "testimonials" && <Testimonials items={testimonials} onChanged={() => router.refresh()} />}

      {tab !== "testimonials" && (
        <div className="sticky bottom-4 z-20 ml-auto flex w-fit max-w-full flex-wrap items-center justify-end gap-3 rounded-3xl border bg-background/95 px-4 py-2.5 shadow-lg backdrop-blur">
          <span className="text-sm text-muted-foreground">{dirty ? "You have unsaved changes" : "All changes saved"}</span>
          <a href="/" target="_blank" rel="noopener noreferrer" className="rounded-full bg-secondary px-5 py-2.5 text-sm font-medium">View home page</a>
          <button type="button" disabled={saving || !dirty} onClick={save} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save changes
          </button>
        </div>
      )}
    </div>
  );
}

// Testimonials save on their own (add / edit / delete), not with the "Save changes" bar.
function Testimonials({ items, onChanged }: { items: T[]; onChanged: () => void }) {
  const blank = { id: "", quote: "", name: "", role: "", audience: "SEEKERS" as T["audience"], isActive: true, sortOrder: 0 };
  const [form, setForm] = useState<T>(blank);
  const [busy, setBusy] = useState(false);

  async function send(method: "POST" | "PATCH" | "DELETE", body: object, done: string) {
    setBusy(true);
    const res = await fetch("/api/admin/home/testimonials", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return toast(data.error ?? "Something went wrong.", "error");
    toast(done); setForm(blank); onChanged();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <Panel className="space-y-3 lg:col-span-2">
        <h2 className="text-lg font-medium">{form.id ? "Edit testimonial" : "Add testimonial"}</h2>
        <Field label="Quote" hint={`${form.quote.length}/220`}><textarea rows={4} maxLength={220} className={input} value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} /></Field>
        <Field label="Person's name"><input className={input} maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Role / place (optional)"><input className={input} maxLength={60} placeholder="Tenant, Bengaluru" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Shown on">
            <select className={input} value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value as T["audience"] })}>
              <option value="SEEKERS">Home seekers page</option><option value="OWNERS">Owners page</option>
            </select>
          </Field>
          <Field label="Order" hint="Smaller shows first"><input type="number" min={0} max={999} className={input} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} /></Field>
        </div>
        <Switch checked={form.isActive} onChange={(v) => setForm({ ...form, isActive: v })} label="Visible on the website" />
        <div className="flex gap-2 pt-1">
          <button type="button" disabled={busy} onClick={() => send(form.id ? "PATCH" : "POST", form, form.id ? "Testimonial updated." : "Testimonial added.")} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{form.id ? "Update" : "Add"}
          </button>
          {form.id && <button type="button" onClick={() => setForm(blank)} className="rounded-full bg-secondary px-5 py-2.5 text-sm font-medium">Cancel</button>}
        </div>
      </Panel>
      <Panel className="lg:col-span-3">
        <h2 className="text-lg font-medium">All testimonials</h2>
        <p className="mt-1 text-sm text-muted-foreground">Each page shows the first 3 visible ones. With none, the section is hidden.</p>
        <ul className="mt-4 space-y-3">
          {items.length === 0 && <li className="rounded-2xl bg-secondary/60 px-4 py-6 text-center text-sm text-muted-foreground">No testimonials yet.</li>}
          {items.map((t) => (
            <li key={t.id} className={`rounded-2xl bg-secondary/60 p-4 ${t.isActive ? "" : "opacity-60"}`}>
              <p className="text-sm">“{t.quote}”</p>
              <p className="mt-2 text-xs text-muted-foreground"><b className="text-foreground">{t.name}</b>{t.role && ` · ${t.role}`} · {t.audience === "OWNERS" ? "Owners page" : "Seekers page"} · order {t.sortOrder}{!t.isActive && " · hidden"}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => setForm(t)} className="rounded-full bg-background px-3 py-1.5 text-xs font-medium">Edit</button>
                <button type="button" disabled={busy} onClick={() => { if (confirm("Delete this testimonial?")) send("DELETE", { id: t.id }, "Testimonial deleted."); }} className="flex items-center gap-1 rounded-full bg-background px-3 py-1.5 text-xs font-medium text-rose-700"><Trash2 className="h-3.5 w-3.5" />Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
