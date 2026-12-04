import { redirect } from "next/navigation";
import { AlertCircle, Building2, IndianRupee, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { AdminShell } from "@/components/admin/AdminShell";
import { ID_TYPE_LABEL, type IdTypeValue } from "@/lib/owner-validation";
import { SMS_VERIFICATION_ENABLED, STATUS_HELP, STATUS_LABEL } from "@/lib/owner-status";
import { PRIORITY_LABEL, STATUS_LABEL as ISSUE_STATUS_LABEL, issueScope, ticketLabel, withWho } from "@/lib/issues";
import { getMyRequests } from "@/lib/requests";
import { ACTIVITY_ACTIONS } from "@/lib/activity";
import { propertiesBase } from "@/lib/routes";
import {
  AccessCard, AccountCard, ActivityCard, ChecklistCard, KycStatusCard, PropertiesCard, StatCard, TeamCard, TicketsCard,
  type ActivityRow, type PropRow, type TeamRow, type TicketRow,
} from "./profile-parts";
import ContactCard from "./contact-card";
import ProfileHeader from "./profile-header";
import type { ProfileValues } from "./profile-save";

const ROLE_LABEL = { SUPER_ADMIN: "Super Admin", PROPERTY_ADMIN: "Property Admin", PROPERTY_MANAGER: "Property Manager" } as const;
const TYPE_LABEL = { PG: "PG", APARTMENT: "Flat / Apartment", FLAT: "Flat / Apartment", BUILDING: "Building" } as const;
const PROPERTY_STATUS = { PENDING: "Pending review", APPROVED: "Live", REJECTED: "Rejected", NEEDS_MORE_INFO: "More information needed" } as const;
const RELATIONSHIP = { OWNER: "Owner", CO_OWNER: "Co-owner", LEASEHOLDER: "Leaseholder", POWER_OF_ATTORNEY: "Power of attorney", AUTHORIZED_MANAGER: "Authorised manager" } as const;
// How many of the 3 KYC steps (Contact check, KYC review, Verified) are finished
const DONE_STEPS = { CONTACT_PENDING: 0, KYC_PENDING: 1, NEEDS_MORE_INFO: 1, REJECTED: 1, RESTRICTED: 1, VERIFIED: 3 } as const;

// What a manager can and cannot do (matches the manager permissions in the app)
const MANAGER_ACCESS = [
  { label: "Allocate and check out residents", allowed: true },
  { label: "Record rent and utility bills in the Payment Ledger", allowed: true },
  { label: "Raise issues to the owner and track replies", allowed: true },
  { label: "Edit or delete the property listing", allowed: false },
  { label: "Add or remove managers and co-owners", allowed: false },
];

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const fmt = (d: Date | null | undefined) => (d ? dateFmt.format(d) : null);
const thisMonth = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).format(new Date());

// ₹6.8L, ₹1.2Cr, ₹45,000
function inr(n: number) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

// Profile for every staff role. Same layout for all; owner-only blocks (KYC, checklist, team, activity) show only when they apply.
export default async function ProfilePage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  const isManager = me.role === "PROPERTY_MANAGER";
  const isAdmin = me.role === "PROPERTY_ADMIN";

  // Same visibility rules as the Dashboard and Properties pages
  const propWhere =
    me.role === "SUPER_ADMIN" ? {}
    : isManager ? { managers: { some: { managerId: me.id } } }
    : { OR: [{ ownerId: me.id }, { coOwners: { some: { userId: me.id } } }] };
  const openWhere = { ...issueScope(me), status: { in: ["OPEN", "IN_PROGRESS"] as ("OPEN" | "IN_PROGRESS")[] } };

  const [profile, creator, properties, rent, openIssues, requests] = await Promise.all([
    prisma.ownerProfile.findUnique({ where: { userId: me.id }, include: { documents: { select: { id: true } } } }),
    me.createdById ? prisma.user.findUnique({ where: { id: me.createdById }, select: { name: true } }) : null,
    prisma.property.findMany({
      where: propWhere,
      select: {
        id: true, name: true, type: true, city: true, sharing: true, status: true, ownerId: true, isActive: true, createdAt: true,
        owner: { select: { name: true } },
        coOwners: { select: { user: { select: { id: true, name: true, email: true, ownerProfile: { select: { phone: true, photoPath: true } } } } } },
        managers: { select: { managerId: true, createdAt: true, assignedById: true, manager: { select: { id: true, name: true, email: true, ownerProfile: { select: { phone: true, photoPath: true } } } } } },
        rooms: { select: { _count: { select: { allocations: { where: { status: "ACTIVE" } } } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.rentPayment.aggregate({ _sum: { amount: true }, where: { paid: true, period: thisMonth(), allocation: { room: { property: propWhere } } } }),
    prisma.issue.count({ where: openWhere }),
    isAdmin ? getMyRequests(me) : null,
  ]);

  // Manager-only numbers: tickets this manager raised, payments marked paid, open tickets per property
  const mgr = isManager
    ? await Promise.all([
        prisma.issue.count({ where: { reportedById: me.id } }),
        prisma.issue.count({ where: { reportedById: me.id, status: { in: ["RESOLVED", "CLOSED"] } } }),
        prisma.issue.count({ where: { reportedById: me.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
        prisma.rentPayment.count({ where: { paid: true, period: thisMonth(), allocation: { room: { property: propWhere } } } }),
        prisma.issue.groupBy({ by: ["propertyId"], where: openWhere, _count: { _all: true } }),
        prisma.issue.findMany({
          where: { reportedById: me.id },
          orderBy: { createdAt: "desc" },
          take: 3,
          select: { id: true, title: true, ticketNo: true, ticketCode: true, status: true, priority: true, escalatedAt: true, recipientId: true, createdAt: true, property: { select: { name: true } } },
        }),
      ])
    : null;
  const raised = mgr?.[0] ?? 0;
  const resolved = mgr?.[1] ?? 0;
  const myOpen = mgr?.[2] ?? 0;
  const paidCount = mgr?.[3] ?? 0;
  const openTickets = new Map<string, number>((mgr?.[4] ?? []).map((r) => [r.propertyId, r._count._all]));
  const recentIssues = mgr?.[5] ?? [];

  const base = propertiesBase(me.role);
  const residents = properties.reduce((n, p) => n + p.rooms.reduce((m, r) => m + r._count.allocations, 0), 0);
  // const live = properties.filter((p) => p.status === "APPROVED").length;
  // const waiting = properties.filter((p) => p.status === "PENDING" || p.status === "NEEDS_MORE_INFO").length;
  // Approval flow off: no "in review" count any more.
  const activeCount = properties.filter((p) => p.isActive).length;

  const propRows: PropRow[] = properties.slice(0, 5).map((p) => {
    const coOwner = p.ownerId !== me.id && p.coOwners.some((c) => c.user.id === me.id);
    const typeText = `${TYPE_LABEL[p.type]}${p.sharing && p.type !== "PG" && p.type !== "BUILDING" ? " (sharing)" : ""}`;
    const units = p.rooms.length;
    const people = p.rooms.reduce((m, r) => m + r._count.allocations, 0);
    if (isManager) {
      const open = openTickets.get(p.id) ?? 0;
      const since = fmt(p.managers.find((x) => x.managerId === me.id)?.createdAt);
      return {
        id: p.id,
        href: `${base}/${p.id}/rooms`,
        name: p.name,
        sub: `${TYPE_LABEL[p.type]} · ${p.city} · owner ${p.owner.name}`,
        sub2: `${units} ${units === 1 ? "unit" : "units"} · ${people} ${people === 1 ? "resident" : "residents"} · ${open} open ${open === 1 ? "ticket" : "tickets"}${since ? ` · since ${since}` : ""}`,
        // status: PROPERTY_STATUS[p.status],
        status: p.status === "APPROVED" ? "" : PROPERTY_STATUS[p.status], // no Live chip now
        good: p.status === "APPROVED",
        inactive: !p.isActive,
      };
    }
    return {
      id: p.id,
      href: `${base}/${p.id}/${coOwner ? "co-owner-documents" : "rooms"}`,
      name: p.name,
      sub: `${typeText} · ${p.city} · ${units} ${units === 1 ? "unit" : "units"} · ${people} ${people === 1 ? "resident" : "residents"}`,
      // status: PROPERTY_STATUS[p.status],
      status: p.status === "APPROVED" ? "" : PROPERTY_STATUS[p.status], // no Live chip now
      good: p.status === "APPROVED",
    };
  });

  // Team = managers and co-owners across my properties (each person once, with how many of my properties they are on)
  type Person = { id: string; name: string; email: string; ownerProfile: { phone: string | null; photoPath: string | null } | null };
  const tally = (list: Person[]): TeamRow[] => {
    const m = new Map<string, TeamRow>();
    for (const u of list) {
      if (u.id === me.id) continue;
      const row = m.get(u.id);
      if (row) row.count++;
      else m.set(u.id, { id: u.id, name: u.name, email: u.email, phone: u.ownerProfile?.phone ?? null, photoPath: u.ownerProfile?.photoPath ?? null, count: 1 });
    }
    return [...m.values()];
  };
  const managers = isAdmin ? tally(properties.flatMap((p) => p.managers.map((x) => x.manager))) : [];
  const coOwners = isAdmin ? tally(properties.flatMap((p) => p.coOwners.map((x) => x.user))) : [];

  const ticketRows: TicketRow[] = recentIssues.map((i) => ({
    id: i.id,
    href: `/dashboard/issues/${i.id}`,
    title: i.title,
    code: ticketLabel(i),
    property: i.property.name,
    priority: PRIORITY_LABEL[i.priority].toLowerCase(),
    status: ISSUE_STATUS_LABEL[i.status],
    statusKey: i.status,
    with: withWho(i),
    escalated: !!i.escalatedAt,
    date: fmt(i.createdAt) ?? "",
  }));

  const [logged, myIssues, myReplies, myBills] = isAdmin
    ? await Promise.all([
        prisma.auditEvent
          .findMany({
            where: { actorId: me.id, OR: [{ subjectType: "PROPERTY", action: { in: ACTIVITY_ACTIONS } }, { action: "RESUBMIT" }] },
            orderBy: { createdAt: "desc" },
            take: 20,
            select: { id: true, subjectType: true, subjectId: true, action: true, note: true, createdAt: true },
          })
          .catch(() => []),
        prisma.issue.findMany({
          where: { reportedById: me.id },
          orderBy: { createdAt: "desc" },
          take: 8,
          select: { id: true, title: true, ticketNo: true, ticketCode: true, createdAt: true, property: { select: { name: true } } },
        }),
        prisma.issueReply.findMany({
          where: { authorId: me.id, kind: "STATUS", OR: [{ message: { contains: "Resolved" } }, { message: { contains: "Closed" } }] },
          orderBy: { createdAt: "desc" },
          take: 8,
          select: { id: true, createdAt: true, issue: { select: { title: true, ticketNo: true, ticketCode: true, property: { select: { name: true } } } } },
        }),
        prisma.residentBill.findMany({
          where: { createdById: me.id },
          orderBy: { createdAt: "desc" },
          take: 8,
          select: { id: true, type: true, period: true, createdAt: true, allocation: { select: { fullName: true, roomLabel: true, room: { select: { property: { select: { name: true } } } } } } },
        }),
      ])
    : [[], [], [], []];

  type Event = ActivityRow & { at: number };
  const when = (d: Date) => fmt(d);
  const propName = new Map(properties.map((p) => [p.id, p.name]));
  const events: Event[] = [];
  const add = (key: string, d: Date, verb: string, subject: string) =>
    events.push({ key, at: d.getTime(), on: when(d), note: null, needsAction: false, verb, subject });

  // for (const i of (requests?.items ?? []).filter((x) => x.reviewedAtMs !== null && x.group !== "REVIEW")) {
  // Property approvals are off, so only the account (KYC) decision shows in activity.
  for (const i of (requests?.items ?? []).filter((x) => x.kind === "ACCOUNT" && x.reviewedAtMs !== null && x.group !== "REVIEW")) {
    events.push({
      key: `${i.kind}-${i.id}`, at: i.reviewedAtMs ?? 0, on: i.reviewedOn, note: i.reviewerNote, needsAction: i.group === "ACTION",
      verb: i.group === "ACTION" ? "Reviewer asked for more information on" : "Reviewer approved",
      subject: i.kind === "ACCOUNT" ? "your account" : i.title,
    });
  }
  if (isAdmin) {
    for (const p of properties) {
      if (p.ownerId === me.id) add(`add-${p.id}`, p.createdAt, "You added the property", p.name);
      for (const m of p.managers) {
        if (m.assignedById === me.id) add(`mgr-${p.id}-${m.managerId}`, m.createdAt, `You assigned ${m.manager.name} as manager of`, p.name);
      }
    }
    for (const e of logged) {
      const name = e.subjectType === "OWNER_KYC" ? "your account" : propName.get(e.subjectId);
      if (!name) continue;
      if (e.action === "CO_OWNER_ADDED") add(`log-${e.id}`, e.createdAt, `You added ${e.note ?? "a co-owner"} as co-owner of`, name);
      else if (e.action === "ROOM_ALLOCATED") add(`log-${e.id}`, e.createdAt, "You allocated", `${e.note ?? "a resident"} · ${name}`);
      else if (e.action === "RESUBMIT" && e.subjectType === "PROPERTY") continue; // old property resubmissions: hidden
      else if (e.action === "RESUBMIT") add(`log-${e.id}`, e.createdAt, "You sent the information the reviewer asked for on", name);
      else add(`log-${e.id}`, e.createdAt, "You edited the property", name);
    }
    for (const i of myIssues) add(`iss-${i.id}`, i.createdAt, "You raised ticket", `${ticketLabel(i)} · ${i.title} (${i.property.name})`);
    for (const r of myReplies) add(`res-${r.id}`, r.createdAt, "You resolved ticket", `${ticketLabel(r.issue)} · ${r.issue.title} (${r.issue.property.name})`);
    for (const b of myBills) {
      add(`bill-${b.id}`, b.createdAt, `You generated a${b.type === "WATER" ? " water" : "n electricity"} bill for`, `${b.allocation.fullName}${b.allocation.roomLabel ? ` · ${b.allocation.roomLabel}` : ""} (${b.allocation.room.property.name}, ${b.period})`);
    }
  }
  const activity: ActivityRow[] = events.sort((a, b) => b.at - a.at).slice(0, 6);

  // ---- header ----
  const verified = profile ? profile.verificationStatus === "VERIFIED" : me.role === "SUPER_ADMIN" || !!me.emailVerifiedAt;
  const chips = [
    { label: ROLE_LABEL[me.role], good: true },
    ...(profile ? [{ label: profile.accountType === "COMPANY" ? "Company" : "Individual" }] : []),
    { label: verified ? "Verified" : "Not verified", good: verified, shield: verified },
  ];

  // ---- account rows ----
  const idLabel = profile?.idType && profile.idNumberMasked ? `${ID_TYPE_LABEL[profile.idType as IdTypeValue] ?? profile.idType} · ${profile.idNumberMasked}` : null;
  const relation = profile?.propertyRelationship ? RELATIONSHIP[profile.propertyRelationship as keyof typeof RELATIONSHIP] ?? null : null;
  const signIn = me.googleId ? (me.passwordHash ? "Google and password" : "Google") : "Email and password";
  const accountRows = [
    { label: "Legal name", value: profile?.legalName ?? me.name },
    ...(idLabel ? [{ label: "ID", value: idLabel }] : []),
    ...(relation ? [{ label: "Relationship to property", value: relation }] : []),
    { label: "Sign-in", value: signIn },
    ...(creator ? [{ label: "Account created by", value: creator.name }] : []),
  ];

  // Manager "Employment" box: who appointed them and who they report to (owners of the properties they manage)
  const reportsTo = [...new Set(properties.map((p) => p.owner.name))].join(", ");
  const employmentRows = [
    { label: "Role", value: ROLE_LABEL[me.role] },
    ...(creator ? [{ label: "Appointed by", value: creator.name }] : []),
    ...(reportsTo ? [{ label: "Reports to", value: reportsTo }] : []),
    { label: "Legal name", value: profile?.legalName ?? me.name },
    ...(idLabel ? [{ label: "ID", value: idLabel }] : []),
    { label: "Sign-in", value: signIn },
  ];

  // What the Edit dialog and the Contact box start from
  const values: ProfileValues = {
    name: profile?.legalName ?? me.name,
    email: me.email,
    phone: profile?.phone ?? "",
    addressLine1: profile?.addressLine1 ?? "",
    addressLine2: profile?.addressLine2 ?? "",
    city: profile?.city ?? "",
    state: profile?.state ?? "",
    postalCode: profile?.postalCode ?? "",
  };

  // ---- checklist + KYC ----
  const docCount = profile?.documents.length ?? 0;
  const checklist = profile
    ? [
        { label: "Email verified", done: !!me.emailVerifiedAt },
        ...(SMS_VERIFICATION_ENABLED ? [{ label: "Mobile verified", done: !!profile.phoneVerifiedAt }] : []),
        { label: "Details submitted", done: !!profile.onboardingCompletedAt, sub: fmt(profile.onboardingCompletedAt) },
        { label: "ID document uploaded", done: docCount > 0, sub: docCount > 0 ? `${docCount} ${docCount === 1 ? "file" : "files"} on record` : null },
        { label: "Terms accepted", done: !!profile.termsAcceptedAt, sub: fmt(profile.termsAcceptedAt) },
        { label: "KYC review", done: profile.verificationStatus === "VERIFIED", sub: STATUS_LABEL[profile.verificationStatus] },
      ]
    : [];
  const managerChecklist = [
    { label: "Email verified", done: !!me.emailVerifiedAt },
    ...(profile
      ? [
          { label: "Identity verified", done: profile.verificationStatus === "VERIFIED", sub: STATUS_LABEL[profile.verificationStatus] },
          { label: "ID document on file", done: docCount > 0, sub: docCount > 0 ? `${docCount} ${docCount === 1 ? "file" : "files"}` : null },
        ]
      : []),
    { label: "Assigned to a property", done: properties.length > 0, sub: `${properties.length} ${properties.length === 1 ? "property" : "properties"}` },
  ];
  const showNote = !!profile?.reviewNote && ["NEEDS_MORE_INFO", "REJECTED", "RESTRICTED"].includes(profile.verificationStatus);

  return (
    <AdminShell role={me.role} name={me.name}>
      <div className="space-y-5">
        <ProfileHeader values={values} photoPath={profile?.photoPath ?? null} chips={chips} memberSince={fmt(me.createdAt) ?? "—"} hasProfile={!!profile} createdByAdmin={!!me.createdById && !me.passwordChangedAt} hasPassword={!!me.passwordHash} needsEmailVerify={me.role !== "SUPER_ADMIN" && !me.emailVerifiedAt} />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {isManager ? (
            <>
              <StatCard label="Assigned properties" value={properties.length} sub={`${properties.filter((p) => p.isActive).length} active`} icon={Building2} />
              <StatCard label="Active residents" value={residents} sub="Across your properties" icon={Users} />
              <StatCard label="My open tickets" value={myOpen} sub={`${raised} raised in total`} icon={AlertCircle} />
              <StatCard label="Rent recorded" value={inr(Number(rent._sum.amount ?? 0))} sub={`${paidCount} ${paidCount === 1 ? "payment" : "payments"} marked paid this month`} icon={IndianRupee} />
            </>
          ) : (
            <>
              <StatCard label="Properties" value={properties.length} sub={`${activeCount} active`} icon={Building2} />
              <StatCard label="Active residents" value={residents} sub="Across your properties" icon={Users} />
              <StatCard label="Rent collected" value={inr(Number(rent._sum.amount ?? 0))} sub="This month, from the ledger" icon={IndianRupee} />
              <StatCard label="Open issues" value={openIssues} sub="Tickets with you" icon={AlertCircle} />
            </>
          )}
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="space-y-5">
            <ContactCard values={values} emailVerified={!!me.emailVerifiedAt} phoneVerified={!!profile?.phoneVerifiedAt} hasProfile={!!profile} canVerifyEmail={me.role !== "SUPER_ADMIN"} />
            {isManager ? (
              <>
                <AccountCard title="Employment" rows={employmentRows} idNote={false} note="Your account was set up and verified by the person who appointed you. To change ID details, contact them or the Super Admin." />
              </>
            ) : (
              <>
                <AccountCard rows={accountRows} idNote={!!idLabel} />
                {profile && <ChecklistCard items={checklist} />}
              </>
            )}
          </div>

          <div className="space-y-5">
            {profile && !isManager && (
              <KycStatusCard
                updated={fmt(profile.statusUpdatedAt) ?? "—"}
                doneCount={DONE_STEPS[profile.verificationStatus]}
                message={STATUS_HELP[profile.verificationStatus]}
                note={showNote ? profile.reviewNote : null}
                noteDate={fmt(profile.statusUpdatedAt) ?? ""}
              />
            )}
            <PropertiesCard rows={propRows} total={properties.length} viewAll={base} subtitle={isManager ? `${properties.length} assigned` : undefined} />
            {isManager && <TicketsCard rows={ticketRows} raised={raised} resolved={resolved} viewAll="/dashboard/issues" />}
            {isAdmin && (
              <div className="grid items-start gap-5 xl:grid-cols-2">
                <TeamCard managers={managers} coOwners={coOwners} />
                <ActivityCard rows={activity} />
              </div>
            )}
          </div>
        </div>

        {isManager && (
          <div className="grid items-stretch gap-5 md:grid-cols-2">
            <ChecklistCard title="Account checklist" items={managerChecklist} />
            <AccessCard items={MANAGER_ACCESS} />
          </div>
        )}
      </div>
    </AdminShell>
  );
}