export type RequestGroup = "ACTION" | "REVIEW" | "APPROVED";
export type RequestKind = "PROPERTY" | "ACCOUNT";

export type RequestItem = {
  id: string;
  kind: RequestKind;
  group: RequestGroup;
  title: string;
  subtitle: string;
  badge: string;
  submittedOn: string;
  submittedAtMs: number;
  reviewedOn: string | null;
  reviewedAgo: string | null;
  reviewedAtMs: number | null;
  /** What the reviewer asked for. Only set when group is ACTION. */
  reviewerNote: string | null;
  /** Button shown on the card when the owner has to act. Null = no button. */
  action: { href: string; label: string } | null;
};

export const GROUP_ORDER: readonly RequestGroup[] = ["ACTION", "REVIEW", "APPROVED"];

export const GROUP_META: Record<RequestGroup, { label: string; hint: string }> = {
  ACTION: { label: "Needs your action", hint: "A reviewer replied" },
  REVIEW: { label: "In review", hint: "Waiting for the reviewer" },
  APPROVED: { label: "Approved", hint: "Nothing more to do" },
};

export const KIND_LABEL: Record<RequestKind, string> = {
  PROPERTY: "Property",
  ACCOUNT: "Account",
};

export function countByGroup(items: readonly RequestItem[]): Record<RequestGroup, number> {
  const counts: Record<RequestGroup, number> = { ACTION: 0, REVIEW: 0, APPROVED: 0 };
  for (const item of items) counts[item.group]++;
  return counts;
}
