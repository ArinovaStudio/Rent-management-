import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/admin";
import { ABOUT_KEY, normalizeAbout } from "@/lib/about-settings";
import { CONTACT_KEY, normalizeContact } from "@/lib/contact-settings";
import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
import { ContactEditor } from "./contact-editor";

export const dynamic = "force-dynamic";

export default async function EditContactPage() {
  const me = await requireSuperAdmin();
  const rows = await prisma.siteSettings.findMany({ where: { key: { in: [CONTACT_KEY, ABOUT_KEY] } } });
  const value = (key: string) => rows.find((r) => r.key === key)?.value;
  return (
    <AdminShell role={me.role} name={me.name ?? "Admin"}>
      <PageHeader title="Edit Contact" sub="Direct line, support hours and offices shown on the public Contact page." />
      <ContactEditor initial={normalizeContact(value(CONTACT_KEY))} initialOffices={normalizeAbout(value(ABOUT_KEY)).offices} />
    </AdminShell>
  );
}
