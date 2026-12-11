import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, MailCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";
import { canManageProperties } from "@/lib/permissions";
import { SMS_VERIFICATION_ENABLED, STATUS_HELP, STATUS_LABEL } from "@/lib/owner-status";
import { propertiesBase } from "@/lib/routes";
import { AdminShell, Panel } from "@/components/admin/AdminShell";
import { Chip, toneFor } from "@/app/admin/ui";
import DashboardView from "@/components/admin/DashboardView";
import { getDashboardData } from "@/lib/dashboard-data";
import VerificationActions from "./verification-actions";
import { Suspense } from "react";
import InboxSummary from "@/components/admin/InboxSummary";

export default async function Dashboard() {
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  const [profile, data] = await Promise.all([
    prisma.ownerProfile.findUnique({ where: { userId: me.id } }),
    getDashboardData(me),
  ]);
  const isManager = me.role === "PROPERTY_MANAGER";
  // const canAdd = !isManager && canManageProperties(me.role, profile?.verificationStatus ?? null);
  // Unverified Property Admins also get the Add property button; the page shows them the KYC banner.
  const canAdd = !isManager;
  const base = propertiesBase(me.role);

  return (
    <AdminShell role={me.role} name={me.name}>
      <div className="mx-auto max-w-[1500px] space-y-4">
        {me.role !== "SUPER_ADMIN" && !me.emailVerifiedAt && <Link href="/dashboard/profile" className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-950 transition hover:bg-amber-100">
          <span className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-amber-800"><MailCheck className="h-5 w-5" /></span><span><strong className="block">Verify your email to secure your account</strong><span className="text-sm text-amber-900/75">Open Profile to get a one-time code and verify your email.</span></span></span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold">Open Profile <ArrowRight className="h-4 w-4" /></span>
        </Link>}

        {profile && <Panel className="p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Account verification</h2><p className="mt-1 text-sm text-muted-foreground">{STATUS_HELP[profile.verificationStatus]}</p></div><Chip tone={toneFor(profile.verificationStatus)}>{STATUS_LABEL[profile.verificationStatus]}</Chip></div>
          {profile.verificationStatus === "CONTACT_PENDING" && SMS_VERIFICATION_ENABLED && <p className="mt-3 text-sm text-muted-foreground">Mobile: {profile.phoneVerifiedAt ? "verified" : "not verified yet"}</p>}
          {profile.reviewNote && ["NEEDS_MORE_INFO", "REJECTED", "RESTRICTED"].includes(profile.verificationStatus) && <p className="mt-3 rounded-2xl bg-cream px-4 py-3 text-sm">Note from the reviewer ({profile.statusUpdatedAt.toLocaleDateString("en-IN")}): {profile.reviewNote}</p>}
          <VerificationActions needsEmail={false} needsDocument={profile.verificationStatus === "NEEDS_MORE_INFO"} />
          {me.role === "PROPERTY_ADMIN" && profile.verificationStatus !== "VERIFIED" && <p className="mt-3 text-sm text-muted-foreground">You can add properties once your account is verified.</p>}
        </Panel>}

        <DashboardView name={me.name} role={me.role} data={data} propertyBase={base} canAddProperty={canAdd}>
          {me.role !== "SUPER_ADMIN" && <Suspense fallback={null}><InboxSummary me={me} /></Suspense>}
        </DashboardView>
      </div>
    </AdminShell>
  );
}
