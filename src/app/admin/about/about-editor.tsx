"use client";
import { useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { Panel } from "@/components/admin/AdminShell";
import { PhotoSlot } from "../home/home-editor";
import { TeamEditor } from "./team-editor";
import { STAT_KEYS, type AboutSettings, type Office, type Story } from "@/lib/about-settings";

const input = "w-full rounded-2xl bg-secondary px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";
const pill = "rounded-full px-4 py-2 text-sm font-medium";

// [key, label, example]
const OFFICE_FIELDS = [["city", "City *", "Pune"], ["address", "Address", "Koregaon Park, Lane 6"], ["hours", "Hours", "Mon–Sat · 10–7"], ["phone", "Phone", "+91 20 4000 2200"], ["people", "People", "22"], ["map", "Map location (optional)", "18.5362,73.8940 or place name"]] as const;

const STORY_FIELDS = [["eyebrow", "Small heading"], ["heading", "Main heading"], ["text", "Story text"], ["quote", "Quote on the photo (empty = hidden)"], ["quoteBy", "Quote by"]] as const;
const TIMELINE_FIELDS = [["year", "Year"], ["title", "Title"], ["text", "Text"]] as const;

const newOffice: Office = { city: "", address: "", hq: false, hours: "", phone: "", people: 0, map: "" };

export function AboutEditor({ initial }: { initial: AboutSettings }) {
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(initial); // what is in the database now
  const [tab, setTab] = useState<"story" | "team" | "offices" | "stats">("story");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const set = (patch: Partial<AboutSettings>) => { setS((p) => ({ ...p, ...patch })); setDirty(true); };

  async function send(value: AboutSettings, done: string) {
    const res = await fetch("/api/admin/about", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(value) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { toast(data.error ?? "Could not save.", "error"); return null; }
    setSaved(data.settings);
    toast(done);
    return data.settings as AboutSettings;
  }

  async function save() {
    if (s.offices.some((o) => !o.city.trim())) return toast("Fill every office city, or delete the empty card.", "error");
    setSaving(true);
    const next = await send(s, "About page updated.");
    setSaving(false);
    if (next) { setS(next); setDirty(false); }
  }

  // Team changes save on their own, without saving unfinished edits in other tabs.
  async function saveTeam(team: AboutSettings["team"], done: string) {
    const next = await send({ ...saved, team }, done);
    if (next) setS((p) => ({ ...p, team: next.team }));
    return !!next;
  }

  // Uses the latest state, because a photo upload can finish after other typing.
  const setPhoto = (change: (p: AboutSettings) => AboutSettings) => { setS(change); setDirty(true); };
  const editStory = (patch: Partial<Story>) => set({ story: { ...s.story, ...patch } });
  const editOffice = (i: number, patch: Partial<Office>) => set({ offices: s.offices.map((o, n) => (n === i ? { ...o, ...patch } : o)) });

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap gap-2">
        {(["story", "team", "offices", "stats"] as const).map((k) => <button key={k} type="button" onClick={() => setTab(k)} className={`${pill} capitalize ${tab === k ? "bg-primary text-primary-foreground" : "bg-background"}`}>{k}</button>)}
      </div>

      {tab === "story" && (
        <>
          <Panel className="space-y-3">
            {STORY_FIELDS.map(([k, label]) => (
              <label key={k} className="block text-sm font-medium">{label}
                {k === "text" || k === "quote"
                  ? <textarea rows={3} className={`${input} mt-1.5 font-normal`} value={s.story[k]} onChange={(e) => editStory({ [k]: e.target.value })} />
                  : <input className={`${input} mt-1.5 font-normal`} value={s.story[k]} onChange={(e) => editStory({ [k]: e.target.value })} />}
              </label>
            ))}
            <div className="max-w-xs"><PhotoSlot label="Story photo" value={s.story.image} onChange={(image) => setPhoto((p) => ({ ...p, story: { ...p.story, image } }))} /></div>
          </Panel>
          <Panel className="space-y-3">
            <h2 className="text-lg font-medium">Small boxes under the photo</h2>
            {s.story.facts.map((f, i) => (
              <div key={i} className="grid grid-cols-2 gap-3">
                {(["value", "label"] as const).map((k) => <input key={k} aria-label={k} placeholder={k} className={input} value={f[k]} onChange={(e) => editStory({ facts: s.story.facts.map((x, n) => (n === i ? { ...x, [k]: e.target.value } : x)) })} />)}
              </div>
            ))}
          </Panel>
          <Panel className="space-y-3">
            <h2 className="text-lg font-medium">Timeline</h2>
            {s.story.timeline.map((t, i) => (
              <div key={i} className="grid gap-3 md:grid-cols-[100px_1fr_2fr_auto]">
                {TIMELINE_FIELDS.map(([k, ph]) => <input key={k} aria-label={ph} placeholder={ph} className={input} value={t[k]} onChange={(e) => editStory({ timeline: s.story.timeline.map((x, n) => (n === i ? { ...x, [k]: e.target.value } : x)) })} />)}
                <button type="button" aria-label="Delete" onClick={() => editStory({ timeline: s.story.timeline.filter((_, n) => n !== i) })} className="text-rose-700"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <button type="button" onClick={() => editStory({ timeline: [...s.story.timeline, { year: "", title: "", text: "" }] })} className={`${pill} flex items-center gap-2 bg-secondary`}><Plus className="h-4 w-4" />Add year</button>
          </Panel>
        </>
      )}

      {tab === "team" && <TeamEditor team={s.team} onSave={saveTeam} />}

      {tab === "offices" && (
        <>
          {s.offices.map((o, i) => (
            <Panel key={i} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-medium">{o.city || "New office"}</h2>
                <button type="button" onClick={() => { if (confirm("Delete this office?")) set({ offices: s.offices.filter((_, n) => n !== i) }); }} className="flex items-center gap-1 text-sm text-rose-700"><Trash2 className="h-4 w-4" />Delete</button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {OFFICE_FIELDS.map(([k, label, ph]) => (
                  <label key={k} className="block text-sm font-medium">{label}<input type={k === "people" ? "number" : "text"} min={0} className={`${input} mt-1.5 font-normal`} placeholder={ph} value={o[k]} onChange={(e) => editOffice(i, { [k]: k === "people" ? Number(e.target.value) : e.target.value })} /></label>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o.hq} onChange={(e) => set({ offices: s.offices.map((x, n) => ({ ...x, hq: n === i && e.target.checked })) })} />Headquarters</label>
            </Panel>
          ))}
          <button type="button" onClick={() => set({ offices: [...s.offices, newOffice] })} className={`${pill} flex items-center gap-2 bg-background`}><Plus className="h-4 w-4" />Add office</button>
        </>
      )}

      {tab === "stats" && (
        <Panel className="space-y-3">
          <p className="text-sm text-muted-foreground">Leave a number empty to show the real count from your data. Type something (like 620+) to show that instead.</p>
          {STAT_KEYS.map((k) => (
            <div key={k} className="grid grid-cols-2 gap-3">
              <input aria-label="Label" className={input} value={s.stats[k].label} onChange={(e) => set({ stats: { ...s.stats, [k]: { ...s.stats[k], label: e.target.value } } })} />
              <input aria-label="Number" className={input} placeholder="Automatic" value={s.stats[k].value} onChange={(e) => set({ stats: { ...s.stats, [k]: { ...s.stats[k], value: e.target.value } } })} />
            </div>
          ))}
        </Panel>
      )}

      {tab !== "team" && <div className="sticky bottom-4 z-20 ml-auto flex w-fit items-center gap-3 rounded-3xl border bg-background/95 px-4 py-2.5 shadow-lg">
        <a href="/about" target="_blank" rel="noopener noreferrer" className={`${pill} bg-secondary`}>View page</a>
        <button type="button" disabled={saving || !dirty} onClick={save} className={`${pill} flex items-center gap-2 bg-primary text-primary-foreground disabled:opacity-50`}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save changes
        </button>
      </div>}
    </div>
  );
}
