"use client";

import { useState } from "react";
import { Panel } from "@/components/admin/AdminShell";
import { GROUP_META, GROUP_ORDER, countByGroup, type RequestGroup, type RequestItem } from "@/lib/request-types";
import { RequestCard } from "./request-card";

type Filter = "ALL" | RequestGroup;

const TABS: readonly { key: Filter; label: string }[] = [
  { key: "ALL", label: "All" },
  ...GROUP_ORDER.map((group) => ({ key: group, label: GROUP_META[group].label })),
];

// All requests are loaded once on the server; tabs only filter in memory, so switching is instant.
export function RequestsPanel({ requests }: { requests: RequestItem[] }) {
  const [filter, setFilter] = useState<Filter>("ALL");

  const counts = countByGroup(requests);
  const visible = filter === "ALL" ? requests : requests.filter((r) => r.group === filter);

  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Requests</h2>
        <div className="flex flex-wrap gap-2">
          {TABS.map(({ key, label }) => {
            const selected = filter === key;
            const count = key === "ALL" ? requests.length : counts[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(key)}
                className={`rounded-full px-3 py-1.5 text-xs ${
                  selected ? "bg-primary text-primary-foreground" : "bg-cream hover:bg-cream/70"
                }`}
              >
                {label} <span className={selected ? "opacity-80" : "text-muted-foreground"}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-cream/60 p-6 text-center text-sm text-muted-foreground">
          {requests.length === 0 ? "You haven't submitted anything yet." : "Nothing here right now."}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {visible.map((item) => (
            <li key={`${item.kind}-${item.id}`}>
              <RequestCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
