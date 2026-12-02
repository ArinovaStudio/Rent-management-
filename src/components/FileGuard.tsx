"use client";
import { useEffect, useRef, useState } from "react";
import { checkFile, type FileKind } from "@/lib/file-rules";

function kindFor(accept: string): FileKind {
  if (/video/i.test(accept)) return "video";
  if (/pdf/i.test(accept)) return "doc";
  return "image";
}

export default function FileGuard() {
  const [messages, setMessages] = useState<string[]>([]);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onChange = (e: Event) => {
      const input = e.target;
      if (!(input instanceof HTMLInputElement) || input.type !== "file" || !input.accept) return;
      const files = Array.from(input.files ?? []);
      if (files.length === 0) return;
      const kind = kindFor(input.accept);
      const good: File[] = [];
      const bad: string[] = [];
      for (const f of files) {
        const problem = checkFile(f, kind);
        if (problem) bad.push(problem);
        else good.push(f);
      }
      if (bad.length === 0) return;

      if (good.length > 0) {
        const keep = new DataTransfer();
        good.forEach((f) => keep.items.add(f));
        input.files = keep.files;
      } else {
        input.value = "";
        e.stopImmediatePropagation();
      }
      setMessages(bad);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMessages([]), 9000);
    };
    document.addEventListener("change", onChange, true);
    return () => {
      document.removeEventListener("change", onChange, true);
      window.clearTimeout(timer.current);
    };
  }, []);

  if (messages.length === 0) return null;
  return (
    <div role="status" aria-live="assertive" className="fixed inset-x-0 bottom-6 z-[100] mx-auto flex w-[min(92vw,30rem)] items-start gap-3 rounded-2xl bg-destructive px-5 py-4 text-sm text-white shadow-lg">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-medium">{messages.length > 1 ? "Some files were not added" : "This file was not added"}</p>
        {messages.slice(0, 3).map((m) => <p key={m} className="break-words">{m}</p>)}
        {messages.length > 3 && <p>and {messages.length - 3} more.</p>}
      </div>
      <button type="button" aria-label="Dismiss" onClick={() => setMessages([])} className="shrink-0 rounded-full px-2 text-lg leading-none hover:bg-white/20">×</button>
    </div>
  );
}
