import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/admin";
import { HOME_KEY, normalizeHomeSettings } from "@/lib/home-settings";
import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
import { HomeEditor } from "./home-editor";

export const dynamic = "force-dynamic";

export default async function EditHomePage() {
  const me = await requireSuperAdmin();
  const [row, testimonials, props] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { key: HOME_KEY } }),
    prisma.testimonial.findMany({ orderBy: [{ audience: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.property.findMany({ where: { isActive: true }, orderBy: { createdAt: "desc" }, take: 300, select: { id: true, name: true, city: true } }),
  ]);
  return (
    <AdminShell role={me.role} name={me.name ?? "Admin"}>
      <PageHeader title="Edit Home" sub="Changes you save here show on the website home page straight away." />
      <HomeEditor
        initial={normalizeHomeSettings(row?.value)}
        testimonials={testimonials.map((t) => ({ id: t.id, quote: t.quote, name: t.name, role: t.role ?? "", audience: t.audience, isActive: t.isActive, sortOrder: t.sortOrder }))}
        properties={props}
      />
    </AdminShell>
  );
}
