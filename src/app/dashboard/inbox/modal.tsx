"use client";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, X } from "lucide-react";

export function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);
  return createPortal(
    <div className="tw fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 text-foreground" role="dialog" aria-modal="true" aria-label={label} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-background">{children}</div>
    </div>,
    document.body,
  );
}

export function ModalHead({ title, sub, onClose, onBack }: { title: ReactNode; sub?: ReactNode; onClose: () => void; onBack?: () => void }) {
  return (
    <div className="flex items-start gap-3 border-b border-cream p-5">
      {onBack && <button type="button" onClick={onBack} aria-label="Back" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream hover:bg-cream/70"><ArrowLeft className="h-4 w-4" /></button>}
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-medium">{title}</h3>
        {sub && <div className="mt-1 text-sm text-muted-foreground">{sub}</div>}
      </div>
      <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-cream"><X className="h-5 w-5" /></button>
    </div>
  );
}
