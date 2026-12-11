"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CalendarDays, CheckCircle2, Loader2, MapPin, Send, Trash2, Video } from "lucide-react";
import { toast } from "@/lib/toast";
import { RESPONSE_LABEL, VIEWING_TYPES, type ResponseKind, type ViewingType, type Visit, type VisitResponse } from "@/lib/inbox";
import { authFetch } from "@/lib/fetch-auth";
import { apiError } from "@/lib/api-error";
import { Modal, ModalHead } from "./modal";

// Each call checks the response and throws the server's message, so the screen only changes when the server said yes.
export async function call(url: string, method: string, body?: unknown) {
  const res = await authFetch(url, { method, ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  if (!res.ok) throw new Error(apiError(res, await res.json().catch(() => null)));
}
const api = {
  markRead: (id: string) => call(`/api/visits/${id}/read`, "PATCH"),
  respond: (id: string, response: VisitResponse) => call(`/api/visits/${id}/respond`, "POST", response),
  remove: (id: string) => call(`/api/visits/${id}`, "DELETE"),
};

export const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function Status({ v }: { v: { respondedAt: string | null; read: boolean } }) {
  if (v.respondedAt) return <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"><CheckCircle2 className="h-3.5 w-3.5" />Responded</span>;
  if (!v.read) return <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">New</span>;
  return <span className="inline-block rounded-full bg-cream px-3 py-1 text-xs font-medium">Awaiting reply</span>;
}

export default function VisitsTable({ visits }: { visits: Visit[] }) {
  const router = useRouter();
  const [items, setItems] = useState(visits);
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<"detail" | "respond">("detail");
  const open = items.find((v) => v.id === openId) ?? null;

  const patch = (id: string, p: Partial<Visit>) => setItems((list) => list.map((v) => (v.id === id ? { ...v, ...p } : v)));
  const close = () => setOpenId(null);

  function expand(v: Visit) {
    setOpenId(v.id);
    setView("detail");
    if (!v.read) { patch(v.id, { read: true }); api.markRead(v.id).then(() => router.refresh()).catch(() => patch(v.id, { read: false })); }
  }

  async function remove(v: Visit) {
    if (!window.confirm(`Delete ticket ${v.ticket}? This can't be undone.`)) return;
    try { await api.remove(v.id); } catch (e) { return toast(e instanceof Error ? e.message : "Couldn't delete the ticket.", "error"); }
    setItems((list) => list.filter((x) => x.id !== v.id));
    close();
    toast("Ticket deleted");
    router.refresh();
  }

  async function send(v: Visit, response: VisitResponse) {
    await api.respond(v.id, response);
    patch(v.id, { respondedAt: new Date().toISOString(), response });
    setView("detail");
    toast(`Response sent to ${v.email}`);
    router.refresh();
  }

  if (items.length === 0) return <p className="rounded-[1.75rem] bg-background p-10 text-center text-muted-foreground">No scheduled visits match these filters.</p>;

  return (
    <>
      <section className="overflow-hidden rounded-[1.75rem] bg-background p-4 shadow-sm md:p-5">
        <p className="mb-3 text-xs text-muted-foreground">{items.length} {items.length === 1 ? "visit request" : "visit requests"}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-cream/70 text-xs text-muted-foreground">
                {["Ticket", "Visitor", "Property", "Visit", "Received", "Status", ""].map((h) => <th key={h || "open"} className="px-3 py-2.5 font-medium first:rounded-l-xl last:rounded-r-xl">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {items.map((v) => (
                <tr key={v.id} className={`border-b border-border/80 last:border-0 hover:bg-cream/20 ${v.read ? "" : "bg-primary/[0.03]"}`}>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="flex items-center gap-2">
                      <span aria-label={v.read ? "Read" : "Unread"} className={`h-2 w-2 shrink-0 rounded-full ${v.read ? "bg-transparent" : "bg-primary"}`} />
                      <span className={`font-mono text-xs ${v.read ? "" : "font-semibold"}`}>{v.ticket}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3"><span className="block font-medium">{v.name}</span><span className="block text-xs text-muted-foreground">{v.email}</span></td>
                  <td className="px-3 py-3">
                    <Link href={`/properties/${v.propertyId}`} target="_blank" className="block font-medium hover:text-primary">{v.propertyName}</Link>
                    {v.unit && <span className="block text-xs text-muted-foreground">{v.unit}</span>}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap"><span className="block">{day(v.date)}</span><span className="block text-xs text-muted-foreground">{v.viewingType}</span></td>
                  <td className="px-3 py-3 whitespace-nowrap text-xs text-muted-foreground">{when(v.createdAt)}</td>
                  <td className="px-3 py-3"><Status v={v} /></td>
                  <td className="px-3 py-3 text-right">
                    <button type="button" onClick={() => expand(v)} aria-label={`Open ${v.ticket}`} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cream px-4 py-2 text-xs font-medium hover:bg-cream/70">Expand<ArrowUpRight className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {open && view === "detail" && <DetailCard v={open} onClose={close} onRespond={() => setView("respond")} onDelete={() => remove(open)} />}
      {open && view === "respond" && <RespondCard v={open} onBack={() => setView("detail")} onClose={close} onSend={(r) => send(open, r)} />}
    </>
  );
}

export function Item({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`rounded-2xl bg-cream/60 px-4 py-3 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="break-words text-sm font-medium">{children || "—"}</div>
    </div>
  );
}

function DetailCard({ v, onClose, onRespond, onDelete }: { v: Visit; onClose: () => void; onRespond: () => void; onDelete: () => void }) {
  const r = v.response;
  return (
    <Modal label={`Visit request ${v.ticket}`} onClose={onClose}>
      <ModalHead title={<span className="font-mono text-lg">{v.ticket}</span>} sub={<Status v={v} />} onClose={onClose} />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Item label="Full name">{v.name}</Item>
          <Item label="Phone number"><a href={`tel:${v.phone}`} className="hover:text-primary">{v.phone}</a></Item>
          <Item label="Email" wide><a href={`mailto:${v.email}`} className="hover:text-primary">{v.email}</a></Item>
          <Item label="Property"><Link href={`/properties/${v.propertyId}`} target="_blank" className="hover:text-primary">{v.propertyName}</Link></Item>
          <Item label="Unit">{v.unit}</Item>
          <Item label="Viewing type">{v.viewingType}</Item>
          <Item label="Preferred date">{day(v.date)}</Item>
          <Item label="Received" wide>{when(v.createdAt)}</Item>
          <Item label="Message / notes" wide>{v.message}</Item>
        </div>
        {r && v.respondedAt && (
          <div className="space-y-1 rounded-2xl bg-primary/5 p-4 text-sm ring-1 ring-primary/20">
            <p className="flex items-center gap-2 font-medium text-primary"><CheckCircle2 className="h-4 w-4" />Responded on {when(v.respondedAt)}</p>
            <p><span className="text-muted-foreground">Reply: </span>{RESPONSE_LABEL[r.kind]}{r.kind !== "decline" && ` · ${day(r.date)}${r.time ? `, ${r.time}` : ""}`}</p>
            {r.kind === "confirm" && r.place && <p><span className="text-muted-foreground">{r.type === "Video Tour" ? "Video link: " : "Meet at: "}</span>{r.place}</p>}
            {r.message && <p className="whitespace-pre-line"><span className="text-muted-foreground">Message: </span>{r.message}</p>}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream p-5">
        <button type="button" onClick={onDelete} className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-5 py-2.5 text-sm text-destructive hover:bg-destructive/20"><Trash2 className="h-4 w-4" />Delete ticket</button>
        <button type="button" onClick={onRespond} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-ink"><Send className="h-4 w-4" />{v.respondedAt ? "Respond again" : "Respond"}</button>
      </div>
    </Modal>
  );
}

function RespondCard({ v, onBack, onClose, onSend }: { v: Visit; onBack: () => void; onClose: () => void; onSend: (r: VisitResponse) => Promise<void> }) {
  const placeFor = (t: ViewingType) => (t === "In-Person" ? v.propertyAddress : "");
  const [kind, setKind] = useState<ResponseKind>("confirm");
  const [f, setF] = useState({ subject: `Re: Your viewing request ${v.ticket}`, date: v.date, time: "", type: v.viewingType, place: placeFor(v.viewingType), message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const slot = kind !== "decline";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (slot && (!f.date || !f.time)) return setError("Choose a date and time for the visit.");
    setBusy(true); setError("");
    try {
      await onSend({ kind, ...f });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send the response. Try again.");
      setBusy(false);
    }
  }

  return (
    <Modal label="Respond to visit request" onClose={onClose}>
      <ModalHead title="Respond to visitor" sub={<span className="font-mono">{v.ticket}</span>} onBack={onBack} onClose={onClose} />
      <form id="respond-form" onSubmit={submit} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(RESPONSE_LABEL) as ResponseKind[]).map((k) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} className="peer sr-only" />
              <span className="block rounded-full bg-cream px-4 py-2 text-sm transition-colors peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">{RESPONSE_LABEL[k]}</span>
            </label>
          ))}
        </div>

        <label className="block space-y-1.5 text-sm font-medium">To<input className="field opacity-60" value={`${v.name} <${v.email}>`} disabled readOnly /></label>
        <label className="block space-y-1.5 text-sm font-medium">Subject<input className="field" value={f.subject} onChange={set("subject")} required /></label>

        {slot && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium"><span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{kind === "confirm" ? "Visit date" : "Suggested date"} *</span><input type="date" className="field" value={f.date} onChange={set("date")} required /></label>
              <label className="block space-y-1.5 text-sm font-medium">{kind === "confirm" ? "Visit time" : "Suggested time"} *<input type="time" className="field" value={f.time} onChange={set("time")} required /></label>
            </div>
            {kind === "confirm" && (
              <>
                <div className="flex flex-wrap gap-2">
                  {VIEWING_TYPES.map((t) => (
                    <label key={t} className="cursor-pointer">
                      <input type="radio" name="type" checked={f.type === t} onChange={() => setF((s) => ({ ...s, type: t, place: placeFor(t) }))} className="peer sr-only" />
                      <span className="flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm transition-colors peer-checked:border-primary peer-checked:bg-mint peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">{t === "Video Tour" ? <Video className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}{t}</span>
                    </label>
                  ))}
                </div>
                <label className="block space-y-1.5 text-sm font-medium">{f.type === "Video Tour" ? "Video call link" : "Meeting point"}
                  <input className="field" value={f.place} onChange={set("place")} placeholder={f.type === "Video Tour" ? "https://meet.google.com/…" : "Address or landmark"} />
                </label>
              </>
            )}
          </>
        )}

        <label className="block space-y-1.5 text-sm font-medium">Message
          <textarea rows={4} className="field resize-none" value={f.message} onChange={set("message")} placeholder={kind === "decline" ? "Let them know why, and offer another property if you can." : "Anything the visitor should bring or know?"} />
        </label>
        {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-5 py-3 text-sm text-destructive">{error}</p>}
      </form>
      <div className="flex justify-end gap-3 border-t border-cream p-5">
        <button type="button" onClick={onBack} className="rounded-full bg-cream px-6 py-2.5 text-sm hover:bg-cream/70">Back</button>
        <button type="submit" form="respond-form" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-ink disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{busy ? "Sending…" : "Send"}
        </button>
      </div>
    </Modal>
  );
}
