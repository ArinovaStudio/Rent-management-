import { Check } from "lucide-react";
import { Panel } from "@/components/admin/AdminShell";
import { KIND_LABEL, type RequestItem } from "@/lib/request-types";

const MAX_EVENTS = 4;

type Decided = RequestItem & { reviewedAtMs: number };

function hasDecision(item: RequestItem): item is Decided {
  return item.reviewedAtMs !== null && item.group !== "REVIEW";
}

export function RecentActivity({ requests }: { requests: RequestItem[] }) {
  const events = requests
    .filter(hasDecision)
    .sort((a, b) => b.reviewedAtMs - a.reviewedAtMs)
    .slice(0, MAX_EVENTS);

  return (
    <Panel className="lg:self-start">
      <h2 className="text-lg font-semibold">Recent activity</h2>
      <p className="text-xs text-muted-foreground">Decisions on your requests</p>

      {events.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nothing yet.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {events.map((e) => {
            const needsAction = e.group === "ACTION";
            const subject = e.kind === "ACCOUNT" ? "your account" : e.title;
            return (
              <li key={`${e.kind}-${e.id}`} className="flex gap-3">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    needsAction ? "bg-cream text-muted-foreground" : "bg-primary text-primary-foreground"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
                <div className="min-w-0 text-sm">
                  <p>
                    {needsAction ? "Reviewer asked for more information on " : "Reviewer approved "}
                    <strong className="font-medium">{subject}</strong>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {KIND_LABEL[e.kind]} · {needsAction ? e.reviewedAgo : e.reviewedOn}
                  </p>
                  {needsAction && e.reviewerNote && (
                    <p className="mt-2 rounded-2xl bg-cream/60 px-3 py-2 text-xs">“{e.reviewerNote}”</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
