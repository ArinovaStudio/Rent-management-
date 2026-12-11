import { NextResponse } from "next/server";
import type { IssueStatus } from "@prisma/client"; // ReviewStatus only needed by the commented-out property review code below
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { getVerificationStatus } from "@/lib/owner-status";
import { issueScope } from "@/lib/issues";
import { inboxPropertyWhere } from "@/lib/inbox";

const RANK = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 } as const;
const OPEN: IssueStatus[] = ["OPEN", "IN_PROGRESS"];
// const OWNER_REVIEW: ReviewStatus[] = ["PENDING", "NEEDS_MORE_INFO", "REJECTED"]; // used by the commented-out code in loadReview

type Item = { id: string; kind: "PROPERTY" | "KYC"; title: string; subtitle: string; status: string; href: string };

export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  // Issues and the review queue don't depend on each other, so they all run at the same time.
  // Before: issues first, then the review queries one step later. Now: one round trip for everything.
  const [issueData, review, inbox] = await Promise.all([loadIssues(me), loadReview(me), loadInbox(me)]);

  return NextResponse.json({ issues: issueData, review, inbox });
}

type Me = { id: string; role: string };

async function loadIssues(me: Me) {
  const issueWhere = { ...issueScope(me as Parameters<typeof issueScope>[0]), status: { in: OPEN } };
  // Fetch one extra row so we only run a separate count when the queue is larger than the sort window.
  const rows = await prisma.issue.findMany({
    where: issueWhere,
    take: 51,
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, priority: true, status: true, createdAt: true,
      property: { select: { name: true } }, room: { select: { label: true } },
    },
  });
  const overflow = rows.length > 50;
  const window = overflow ? rows.slice(0, 50) : rows;
  const total = overflow ? await prisma.issue.count({ where: issueWhere }) : rows.length;
  const items = window
    .sort((a, b) => RANK[a.priority] - RANK[b.priority])
    .slice(0, 8)
    .map((i) => ({
      id: i.id, title: i.title, priority: i.priority, status: i.status,
      place: `${i.property.name}${i.room ? ` · ${i.room.label}` : ""}`,
      createdAt: i.createdAt,
    }));
  return { total, items };
}

async function loadInbox(me: Me) {
  if (me.role === "SUPER_ADMIN") return { total: 0, items: [] };
  const where = { property: inboxPropertyWhere(me) };
  const unread = { ...where, readAt: null };
  const latest = { where, orderBy: { createdAt: "desc" }, take: 8 } as const;
  const [visitTotal, inquiryTotal, visits, inquiries] = await Promise.all([
    prisma.visitRequest.count({ where: unread }),
    prisma.inquiry.count({ where: unread }),
    prisma.visitRequest.findMany({ ...latest, select: { id: true, name: true, ticket: true, createdAt: true, readAt: true, property: { select: { name: true } } } }),
    prisma.inquiry.findMany({ ...latest, select: { id: true, name: true, ticket: true, createdAt: true, readAt: true, property: { select: { name: true } } } }),
  ]);
  const item = (kind: "VISIT" | "INQUIRY", tab: string) => (v: (typeof visits)[number]) => ({
    id: v.id, kind, title: v.name, subtitle: `${v.property.name} · ${v.ticket}`,
    unread: !v.readAt, createdAt: v.createdAt.toISOString(), href: `/dashboard/inbox?tab=${tab}`,
  });
  return {
    total: visitTotal + inquiryTotal,
    items: [...visits.map(item("VISIT", "visits")), ...inquiries.map(item("INQUIRY", "inquiries"))]
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, 8),
  };
}

async function loadReview(me: Me): Promise<{ total: number; items: Item[] }> {
  if (me.role === "SUPER_ADMIN") {
    // Property approvals switched off: the Super Admin queue now only holds KYC reviews.
    // const [props, kyc] = await Promise.all([
    //   prisma.property.findMany({
    //     where: { status: "PENDING" }, orderBy: { updatedAt: "asc" }, take: 7,
    //     select: { id: true, name: true, city: true, owner: { select: { name: true } } },
    //   }),
    //   prisma.ownerProfile.findMany({
    //     where: { verificationStatus: "KYC_PENDING" }, orderBy: { createdAt: "asc" }, take: 7,
    //     select: { id: true, legalName: true, user: { select: { name: true } } },
    //   }),
    // ]);
    // const [propCount, kycCount] = await Promise.all([
    //   props.length < 7 ? props.length : prisma.property.count({ where: { status: "PENDING" } }),
    //   kyc.length < 7 ? kyc.length : prisma.ownerProfile.count({ where: { verificationStatus: "KYC_PENDING" } }),
    // ]);
    // return {
    //   total: propCount + kycCount,
    //   items: [
    //     ...props.slice(0, 6).map((p): Item => ({ id: p.id, kind: "PROPERTY", title: p.name, subtitle: `${p.city} · by ${p.owner.name}`, status: "PENDING", href: "/admin/approvals" })),
    //     ...kyc.slice(0, 6).map((k): Item => ({ id: k.id, kind: "KYC", title: k.legalName ?? k.user.name, subtitle: "Owner KYC", status: "KYC_PENDING", href: "/admin/kyc" })),
    //   ],
    // };
    const kyc = await prisma.ownerProfile.findMany({
      where: { verificationStatus: "KYC_PENDING" }, orderBy: { createdAt: "asc" }, take: 7,
      select: { id: true, legalName: true, user: { select: { name: true } } },
    });
    const kycCount = kyc.length < 7 ? kyc.length : await prisma.ownerProfile.count({ where: { verificationStatus: "KYC_PENDING" } });
    return {
      total: kycCount,
      items: kyc.slice(0, 6).map((k): Item => ({ id: k.id, kind: "KYC", title: k.legalName ?? k.user.name, subtitle: "Owner KYC", status: "KYC_PENDING", href: "/admin/kyc" })),
    };
  }

  if (me.role === "PROPERTY_ADMIN") {
    // Property approvals switched off: owners only see their KYC item here.
    // const [props, kycStatus] = await Promise.all([
    //   prisma.property.findMany({
    //     where: { ownerId: me.id, status: { in: OWNER_REVIEW } }, orderBy: { updatedAt: "desc" }, take: 8,
    //     select: { id: true, name: true, status: true, reviewNote: true },
    //   }),
    //   getVerificationStatus(me.id),
    // ]);
    // const items: Item[] = props.map((p) => ({
    //   id: p.id, kind: "PROPERTY", title: p.name,
    //   subtitle: p.reviewNote ?? (p.status === "PENDING" ? "Waiting for Super Admin review" : ""),
    //   status: p.status, href: `/dashboard/properties/${p.id}/edit`,
    // }));
    const kycStatus = await getVerificationStatus(me.id);
    const items: Item[] = [];
    if (kycStatus && kycStatus !== "VERIFIED") {
      items.unshift({ id: "kyc", kind: "KYC", title: "Your account verification", subtitle: "", status: kycStatus, href: "/dashboard" });
    }
    return { total: items.length, items };
  }

  return { total: 0, items: [] };
}
