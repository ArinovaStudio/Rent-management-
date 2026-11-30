import { requireSuperAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import DashboardView from "@/components/admin/DashboardView";
import { getDashboardData } from "@/lib/dashboard-data";
import { propertiesBase } from "@/lib/routes";

export default async function AdminDashboardPage() {
  const me = await requireSuperAdmin();
  const data = await getDashboardData(me);

  return (
    <AdminShell role={me.role} name={me.name}>
      <DashboardView name={me.name} role={me.role} data={data} propertyBase={propertiesBase(me.role)} canAddProperty />
    </AdminShell>
  );
}
