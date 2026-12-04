import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/current-user";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { canManageProperties } from "@/lib/permissions";
import { STATUS_HELP, STATUS_LABEL } from "@/lib/owner-status";
import PropertyForm from "../property-form";
import { AdminShell } from "@/components/admin/AdminShell";
import { listedByInfo } from "@/lib/property-fields";

export default async function NewPropertyPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  if (me.role !== "SUPER_ADMIN" && me.role !== "PROPERTY_ADMIN") redirect("/dashboard");

  // Super Admin: owners dropdown only. Property Admin: one user row covers verification + listed-by.
  const [owners, lister] = await Promise.all([
    me.role === "SUPER_ADMIN"
      ? prisma.user.findMany({
          where: { role: "PROPERTY_ADMIN", ownerProfile: { is: { verificationStatus: "VERIFIED" } } },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve(undefined),
    me.role === "PROPERTY_ADMIN"
      ? prisma.user.findUnique({
          where: { id: me.id },
          select: {
            name: true, email: true, role: true,
            ownerProfile: { select: { legalName: true, phone: true, accountType: true, verificationStatus: true } },
          },
        })
      : Promise.resolve(null),
  ]);

  // if (me.role === "PROPERTY_ADMIN" && !canManageProperties(me.role, lister?.ownerProfile?.verificationStatus ?? null)) {
  //   redirect("/dashboard");
  // }
  // Not verified yet: show the "Complete KYC verification" banner instead of the form.
  if (me.role === "PROPERTY_ADMIN" && !canManageProperties(me.role, lister?.ownerProfile?.verificationStatus ?? null)) {
    const st = lister?.ownerProfile?.verificationStatus ?? "CONTACT_PENDING";
    return (
      <AdminShell role={me.role} name={me.name ?? "Account"}>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-950">
          <span className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-amber-800"><ShieldAlert className="h-5 w-5" /></span>
            <span>
              <strong className="block">Complete KYC verification</strong>
              <span className="text-sm">{STATUS_LABEL[st]}. {STATUS_HELP[st]} You can add properties once your account is verified.</span>
            </span>
          </span>
          <Link href="/dashboard" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-ink">Check verification</Link>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell role={me.role} name={me.name ?? "Account"}>
      {/* Approval flow off: new properties no longer wait for review.
      {me.role === "PROPERTY_ADMIN" && (
        <p className="mb-6 rounded-2xl bg-background px-5 py-3 text-sm text-muted-foreground">New properties are reviewed by the Super Admin before they go live.</p>
      )} */}
      <PropertyForm owners={owners} role={me.role} listedBy={lister ? listedByInfo(lister) : null} />
    </AdminShell>
  );
}
