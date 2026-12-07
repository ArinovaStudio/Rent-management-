"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Receipt, X } from "lucide-react";

export type BillPerson = { id: string; name: string; phone: string; email: string | null; rent: number; moveIn: string };
export type BillRoom = { id: string; label: string; floor: number | null; category: string; people: BillPerson[] };

type Kind = "ELECTRICITY" | "WATER";
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const lbl = "grid gap-1.5 text-sm";

export default function GenerateBill({ rooms }: { rooms: BillRoom[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [floorKey, setFloorKey] = useState("");
  const [roomId, setRoomId] = useState("");
  const [personId, setPersonId] = useState("");
  const [kind, setKind] = useState<Kind>("ELECTRICITY");
  const [error, setError] = useState("");
  const [going, setGoing] = useState(false);

  const floors = [...new Set(rooms.filter((r) => r.floor != null).map((r) => r.floor as number))].sort((a, b) => a - b);
  const hasNoFloor = rooms.some((r) => r.floor == null);
  const askFloor = floors.length > 0;
  const activeFloor = askFloor ? floorKey : "none";
  const roomsHere = activeFloor === "" ? [] : rooms.filter((r) => (activeFloor === "none" ? r.floor == null : String(r.floor) === activeFloor));
  const room = roomsHere.find((r) => r.id === roomId);
  const person = room?.people.find((p) => p.id === personId) ?? room?.people[0];

  function close() {
    setOpen(false); setFloorKey(""); setRoomId(""); setPersonId(""); setKind("ELECTRICITY"); setError(""); setGoing(false);
  }

  function generate() {
    if (!person) return setError(askFloor && !floorKey ? "Select the floor first." : "Select the room or flat.");
    setGoing(true);
    router.push(`/dashboard/bills/new?allocation=${encodeURIComponent(person.id)}&type=${kind}`);
  }

  const modal = (
    <div className="tw fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 text-foreground" role="dialog" aria-modal="true" aria-label="Generate bill">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-background">
        <div className="flex items-start justify-between gap-4 border-b border-cream p-5">
          <div>
            <h3 className="text-xl font-medium">Generate bill</h3>
            <p className="text-sm text-muted-foreground">Choose the resident and the bill type. You enter the units and rate on the invoice page next.</p>
          </div>
          <button type="button" onClick={close} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {askFloor && (
            <label className={lbl}><span className="font-medium">Floor</span>
              <select className="field" value={floorKey} onChange={(e) => { setFloorKey(e.target.value); setRoomId(""); setPersonId(""); setError(""); }}>
                <option value="">Select floor</option>
                {floors.map((f) => <option key={f} value={String(f)}>Floor {f}</option>)}
                {hasNoFloor && <option value="none">Other rooms (no floor)</option>}
              </select>
            </label>
          )}

          {activeFloor !== "" && (
            <label className={lbl}><span className="font-medium">{askFloor ? "Flat / room on this floor" : "Room / flat"}</span>
              <select className="field" value={roomId} onChange={(e) => { setRoomId(e.target.value); setPersonId(""); setError(""); }}>
                <option value="">Select flat / room</option>
                {roomsHere.map((r) => <option key={r.id} value={r.id}>{r.label}{r.people.length ? ` · ${r.people.map((p) => p.name).join(", ")}` : ""}</option>)}
              </select>
            </label>
          )}

          {room && (
            <>
              {room.people.length > 1 && (
                <label className={lbl}><span className="font-medium">Person</span>
                  <select className="field" value={person?.id} onChange={(e) => setPersonId(e.target.value)}>
                    {room.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </label>
              )}
              {person && (
                <div className="rounded-2xl bg-cream/60 p-4 text-sm">
                  <p className="font-medium">{person.name}</p>
                  <p className="text-muted-foreground">{person.phone}{person.email ? ` · ${person.email}` : ""}</p>
                  <p className="text-muted-foreground">{room.label}{room.floor != null ? ` · Floor ${room.floor}` : ""} · {room.category}</p>
                  <p className="text-muted-foreground">{inr(person.rent)}/month · Move-in {person.moveIn}</p>
                </div>
              )}

              <label className={lbl}><span className="font-medium">Bill type</span>
                <select className="field" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
                  <option value="ELECTRICITY">Electricity</option>
                  <option value="WATER">Water</option>
                </select>
              </label>
            </>
          )}

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="button" disabled={going || !room} onClick={generate} className="w-full rounded-full bg-primary px-5 py-3 text-primary-foreground hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50">
            {going ? "Opening…" : "Generate Bill"}
          </button>
          {!room && !error && <p className="text-center text-xs text-muted-foreground">{askFloor && !floorKey ? "Select a floor, then a flat / room, to continue." : "Select a flat / room to continue."}</p>}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button type="button" disabled={rooms.length === 0} onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full bg-background px-6 py-3 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50">
        <Receipt className="h-5 w-5" />Generate bill
      </button>
      {mounted && open && createPortal(modal, document.body)}
    </>
  );
}