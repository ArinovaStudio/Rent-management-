import { GROUP_META, GROUP_ORDER, type RequestGroup } from "@/lib/request-types";

// Full class names so Tailwind can see them.
const COLOR: Record<RequestGroup, string> = {
  ACTION: "bg-amber-500",
  REVIEW: "bg-primary",
  APPROVED: "bg-emerald-600",
};

type Props = {
  counts: Record<RequestGroup, number>;
  total: number;
};

export function RequestStats({ counts, total }: Props) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {GROUP_ORDER.map((group) => {
        const percent = total === 0 ? 0 : (counts[group] / total) * 100;
        return (
          <li key={group} className="rounded-2xl bg-background p-4">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className={`h-2 w-2 rounded-full ${COLOR[group]}`} aria-hidden="true" />
              {GROUP_META[group].label}
            </p>
            <p className="mt-2 text-3xl tracking-tight">{counts[group]}</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-cream">
              <div className={`h-full rounded-full ${COLOR[group]}`} style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{GROUP_META[group].hint}</p>
          </li>
        );
      })}
    </ul>
  );
}
