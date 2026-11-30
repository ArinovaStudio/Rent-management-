import type { Property } from "@prisma/client";
import { prisma } from "@/lib/db";
import { STATUS_HELP, STATUS_LABEL, type VerificationStatusValue } from "@/lib/owner-status";
import { propertiesBase } from "@/lib/routes";
import { GROUP_ORDER, type RequestGroup, type RequestItem } from "@/lib/request-types";

type PropertyStatus = Property["status"];

const DAY_MS = 86_400_000;

const PROPERTY_GROUP: Record<PropertyStatus, RequestGroup> = {
  PENDING: "REVIEW",
  NEEDS_MORE_INFO: "ACTION",
  REJECTED: "ACTION",
  APPROVED: "APPROVED",
};

const PROPERTY_BADGE: Record<PropertyStatus, string> = {
  PENDING: "Pending review",
  NEEDS_MORE_INFO: "More information needed",
  REJECTED: "Rejected",
  APPROVED: "Approved",
};

const PROFILE_GROUP: Record<VerificationStatusValue, RequestGroup> = {
  CONTACT_PENDING: "REVIEW",
  KYC_PENDING: "REVIEW",
  NEEDS_MORE_INFO: "ACTION",
  REJECTED: "ACTION",
  RESTRICTED: "ACTION",
  VERIFIED: "APPROVED",
};

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

function daysAgo(date: Date) {
  const days = Math.floor((Date.now() - date.getTime()) / DAY_MS);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

// Dates are turned into text here, on the server, so the client never formats a date
// (no timezone or "3 days ago" mismatch on hydration).
function dateFields(submittedAt: Date, reviewedAt: Date | null) {
  return {
    submittedOn: dateFormat.format(submittedAt),
    submittedAtMs: submittedAt.getTime(),
    reviewedOn: reviewedAt ? dateFormat.format(reviewedAt) : null,
    reviewedAgo: reviewedAt ? daysAgo(reviewedAt) : null,
    reviewedAtMs: reviewedAt ? reviewedAt.getTime() : null,
  };
}

export async function getMyRequests(me: { id: string; role: string }) {
  const [profile, properties] = await Promise.all([
    prisma.ownerProfile.findUnique({
      where: { userId: me.id },
      select: {
        verificationStatus: true,
        reviewNote: true,
        reviewedAt: true,
        statusUpdatedAt: true,
        onboardingCompletedAt: true,
        createdAt: true,
      },
    }),
    prisma.property.findMany({
      where: { ownerId: me.id },
      select: { id: true, name: true, city: true, status: true, reviewNote: true, reviewedAt: true, createdAt: true, updatedAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const base = propertiesBase(me.role);
  const items: RequestItem[] = [];

  if (profile) {
    const status = profile.verificationStatus;
    const group = PROFILE_GROUP[status];
    const reviewedAt = group === "REVIEW" ? null : (profile.reviewedAt ?? profile.statusUpdatedAt);

    items.push({
      id: "kyc",
      kind: "ACCOUNT",
      group,
      title: "Account verification",
      subtitle: "Identity (KYC)",
      badge: STATUS_LABEL[status],
      ...dateFields(profile.onboardingCompletedAt ?? profile.createdAt, reviewedAt),
      reviewerNote: group === "ACTION" ? (profile.reviewNote ?? STATUS_HELP[status]) : null,
      action: group === "ACTION" ? { href: "/dashboard", label: "Open dashboard to respond" } : null,
    });
  }

  for (const p of properties) {
    const group = PROPERTY_GROUP[p.status];
    // A resubmitted property keeps its old reviewedAt, so only show it once a decision is current.
    const reviewedAt = group === "REVIEW" ? null : (p.reviewedAt ?? p.updatedAt);

    items.push({
      id: p.id,
      kind: "PROPERTY",
      group,
      title: p.name,
      subtitle: `Property listing · ${p.city}`,
      badge: PROPERTY_BADGE[p.status],
      ...dateFields(p.createdAt, reviewedAt),
      reviewerNote: group === "ACTION" ? (p.reviewNote ?? "The reviewer needs more information on this property.") : null,
      action: group === "ACTION" ? { href: `${base}/${p.id}/edit`, label: "Update and resubmit" } : null,
    });
  }

  items.sort(
    (a, b) =>
      GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || b.submittedAtMs - a.submittedAtMs,
  );

  return { items, verificationStatus: profile?.verificationStatus ?? null };
}
