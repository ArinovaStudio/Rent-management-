import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getSessionUser } from "@/lib/current-user";
import { canManageProperties } from "@/lib/permissions";
import { countByGroup } from "@/lib/request-types";
import { getMyRequests } from "@/lib/requests";
import { propertiesBase } from "@/lib/routes";
import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
import { RecentActivity } from "./recent-activity";
import { RequestStats } from "./request-stats";
import { RequestsPanel } from "./requests-panel";


export default async function RequestsPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  if (me.role === "SUPER_ADMIN") redirect("/admin/approvals");
  // Managers keep everything about their tickets in Issues.
  if (me.role === "PROPERTY_MANAGER") redirect("/dashboard/issues");

  const { items, verificationStatus } = await getMyRequests(me);
  const counts = countByGroup(items);
  const firstName = me.name.trim().split(/\s+/)[0] || "Hi";

  return (
    <AdminShell role={me.role} name={me.name}>
      <div className="space-y-5">
        <RequestStats counts={counts} total={items.length} />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_500px]">
          <RequestsPanel requests={items} />
          <RecentActivity requests={items} />
        </div>
      </div>
    </AdminShell>
  );
}
