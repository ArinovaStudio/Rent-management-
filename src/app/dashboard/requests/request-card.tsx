import Link from "next/link";
import { ArrowRight, Building2, Check, MessageSquare, ShieldCheck } from "lucide-react";
import type { RequestGroup, RequestItem } from "@/lib/request-types";

type StepState = "done" | "current" | "todo";
type Step = { label: string; state: StepState };

const STEPS: Record<RequestGroup, readonly Step[]> = {
  ACTION: [
    { label: "Submitted", state: "done" },
    { label: "Needs your Attention", state: "current" },
    { label: "Decision", state: "todo" },
  ],
  REVIEW: [
    { label: "Submitted", state: "done" },
    { label: "In review", state: "current" },
    { label: "Decision", state: "todo" },
  ],
  APPROVED: [
    { label: "Submitted", state: "done" },
    { label: "In review", state: "done" },
    { label: "Approved", state: "done" },
  ],
};

const BADGE_STYLE: Record<RequestGroup, string> = {
  ACTION: "bg-amber-100 text-amber-900",
  REVIEW: "bg-primary/10 text-primary",
  APPROVED: "bg-primary/10 text-primary",
};

const DOT_STYLE: Record<StepState, string> = {
  done: "bg-primary text-primary-foreground",
  current: "bg-ink text-ink-foreground",
  todo: "bg-foreground/10 text-muted-foreground",
};

function StepDot({ state, number }: { state: StepState; number: number }) {
  return (
    <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${DOT_STYLE[state]}`}>
      {state === "done" ? <Check className="h-3 w-3" strokeWidth={3} /> : number}
    </span>
  );
}

function Stepper({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-y-1 text-xs">
      {steps.map((step, i) => (
        <li key={step.label} className="flex items-center">
          {i > 0 && (
            <span
              aria-hidden="true"
              className={`mx-2 h-px w-9 ${steps[i - 1].state === "done" ? "bg-primary" : "bg-foreground/10"}`}
            />
          )}
          <StepDot state={step.state} number={i + 1} />
          <span className={`ml-2 ${step.state === "todo" ? "text-muted-foreground" : ""}`}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

function metaLine(item: RequestItem) {
  const submitted = `Submitted ${item.submittedOn}`;
  if (item.group === "REVIEW") return `${submitted} · waiting for the reviewer`;
  if (item.group === "ACTION") return `${submitted} · reviewed ${item.reviewedAgo}`;
  return `${submitted} · reviewed ${item.reviewedOn}`;
}

export function RequestCard({ item }: { item: RequestItem }) {
  const needsAction = item.group === "ACTION";
  const KindIcon = item.kind === "ACCOUNT" ? ShieldCheck : Building2;

  return (
    <article className={`rounded-2xl p-4 ${needsAction ? "border border-amber-200 bg-amber-50" : "bg-cream/60"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background text-primary">
            <KindIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium">{item.title}</h3>
            <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${BADGE_STYLE[item.group]}`}>
          {item.badge}
        </span>
      </div>

      <div className="mt-4">
        <Stepper steps={STEPS[item.group]} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{metaLine(item)}</p>

      {needsAction && item.reviewerNote && (
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-background px-3 py-2.5 text-sm">
          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <span>
            <strong className="font-medium">Reviewer:</strong> {item.reviewerNote}
          </span>
        </p>
      )}

      {item.action && (
        <Link
          href={item.action.href}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-ink"
        >
          {item.action.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </article>
  );
}
