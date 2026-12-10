import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/admin";
import { ABOUT_KEY, normalizeAbout } from "@/lib/about-settings";
import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
import { AboutEditor } from "./about-editor";

export const dynamic = "force-dynamic";

export default async function EditAboutPage() {
  const me = await requireSuperAdmin();
  const row = await prisma.siteSettings.findUnique({ where: { key: ABOUT_KEY } });
  return (
    <AdminShell role={me.role} name={me.name ?? "Admin"}>
      <PageHeader title="Edit About" sub="Team, offices and numbers shown on the public About page." />
      <AboutEditor initial={normalizeAbout(row?.value)} />
    </AdminShell>
  );
}
