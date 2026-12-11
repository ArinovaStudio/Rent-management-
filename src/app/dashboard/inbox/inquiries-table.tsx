"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Loader2, Send, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import type { Inquiry, InquiryResponse } from "@/lib/inbox";
import { Modal, ModalHead } from "./modal";
import { Item, Status, call, when } from "./visits-table";

const api = {
  markRead: (id: string) => call(`/api/inquiries/${id}/read`, "PATCH"),
  respond: (id: string, response: InquiryResponse) => call(`/api/inquiries/${id}/respond`, "POST", response),
  remove: (id: string) => call(`/api/inquiries/${id}`, "DELETE"),
};

export default function InquiriesTable({ inquiries }: { inquiries: Inquiry[] }) {
  const router = useRouter();
  const [items, setItems] = useState(inquiries);
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<"detail" | "respond">("detail");
  const open = items.find((v) => v.id === openId) ?? null;

  const patch = (id: string, p: Partial<Inquiry>) => setItems((list) => list.map((v) => (v.id === id ? { ...v, ...p } : v)));
  const close = () => setOpenId(null);

  function expand(v: Inquiry) {
    setOpenId(v.id);
    setView("detail");
    if (!v.read) { patch(v.id, { read: true }); api.markRead(v.id).then(() => router.refresh()).catch(() => patch(v.id, { read: false })); }
  }

  async function remove(v: Inquiry) {
    if (!window.confirm(`Delete ticket ${v.ticket}? This can't be undone.`)) return;
    try { await api.remove(v.id); } catch (e) { return toast(e instanceof Error ? e.message : "Couldn't delete the ticket.", "error"); }
    setItems((list) => list.filter((x) => x.id !== v.id));
    close();
    toast("Ticket deleted");
    router.refresh();
  }

  async function send(v: Inquiry, response: InquiryResponse) {
    await api.respond(v.id, response);
    patch(v.id, { respondedAt: new Date().toISOString(), response });
    setView("detail");
    toast(`Response sent to ${v.email}`);
    router.refresh();
  }

  if (items.length === 0) return <p className="rounded-[1.75rem] bg-background p-10 text-center text-muted-foreground">No enquiries match these filters.</p>;

  return (
    <>
      <section className="overflow-hidden rounded-[1.75rem] bg-background p-4 shadow-sm md:p-5">
        <p className="mb-3 text-xs text-muted-foreground">{items.length} {items.length === 1 ? "enquiry" : "enquiries"}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-cream/70 text-xs text-muted-foreground">
                {["Ticket", "Visitor", "Property", "Message", "Received", "Status", ""].map((h) => <th key={h || "open"} className="px-3 py-2.5 font-medium first:rounded-l-xl last:rounded-r-xl">{h}</th>)}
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
                  <td className="px-3 py-3"><Link href={`/properties/${v.propertyId}`} target="_blank" className="block font-medium hover:text-primary">{v.propertyName}</Link></td>
                  <td className="max-w-[260px] overflow-hidden px-3 py-3">
                    <span className="block truncate text-muted-foreground">
                      {v.message || "—"}
                    </span>
                  </td>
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

function DetailCard({ v, onClose, onRespond, onDelete }: { v: Inquiry; onClose: () => void; onRespond: () => void; onDelete: () => void }) {
  const r = v.response;
  return (
    <Modal label={`Enquiry ${v.ticket}`} onClose={onClose}>
      <ModalHead title={<span className="font-mono text-lg">{v.ticket}</span>} sub={<Status v={v} />} onClose={onClose} />
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Item label="Full name">{v.name}</Item>
          <Item label="Phone number">{v.phone && <a href={`tel:${v.phone}`} className="hover:text-primary">{v.phone}</a>}</Item>
          <Item label="Email" wide><a href={`mailto:${v.email}`} className="hover:text-primary">{v.email}</a></Item>
          <Item label="Property"><Link href={`/properties/${v.propertyId}`} target="_blank" className="hover:text-primary">{v.propertyName}</Link></Item>
          <Item label="Received">{when(v.createdAt)}</Item>
          <Item label="Message / notes" wide><span className="whitespace-pre-line">{v.message}</span></Item>
        </div>
        {r && v.respondedAt && (
          <div className="space-y-1 rounded-2xl bg-primary/5 p-4 text-sm ring-1 ring-primary/20">
            <p className="flex items-center gap-2 font-medium text-primary"><CheckCircle2 className="h-4 w-4" />Responded on {when(v.respondedAt)}</p>
            <p><span className="text-muted-foreground">Subject: </span>{r.subject}</p>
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

function RespondCard({ v, onBack, onClose, onSend }: { v: Inquiry; onBack: () => void; onClose: () => void; onSend: (r: InquiryResponse) => Promise<void> }) {
  const [f, setF] = useState({ subject: `Re: Your enquiry ${v.ticket}`, message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await onSend(f);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send the response. Try again.");
      setBusy(false);
    }
  }

  return (
    <Modal label="Respond to enquiry" onClose={onClose}>
      <ModalHead title="Respond to visitor" sub={<span className="font-mono">{v.ticket}</span>} onBack={onBack} onClose={onClose} />
      <form id="respond-form" onSubmit={submit} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
        <label className="block space-y-1.5 text-sm font-medium">To<input className="field opacity-60" value={`${v.name} <${v.email}>`} disabled readOnly /></label>
        <label className="block space-y-1.5 text-sm font-medium">Subject<input className="field" value={f.subject} onChange={set("subject")} required /></label>
        <label className="block space-y-1.5 text-sm font-medium">Message *
          <textarea rows={6} className="field resize-none" value={f.message} onChange={set("message")} required placeholder="Answer the visitor's question or share next steps." />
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
