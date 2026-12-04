import { redirect } from "next/navigation";

// My requests is switched off. KYC status is shown on the Profile page.
// The original page code is kept below, commented out. To restore: delete this stub and uncomment the block.
export default function RequestsDisabled() {
  redirect("/dashboard");
}

// ----- ORIGINAL PAGE CODE (commented out) -----
// import Link from "next/link";
// import { redirect } from "next/navigation";
// import { Plus } from "lucide-react";
// import { getSessionUser } from "@/lib/current-user";
// import { canManageProperties } from "@/lib/permissions";
// import { countByGroup } from "@/lib/request-types";
// import { getMyRequests } from "@/lib/requests";
// import { propertiesBase } from "@/lib/routes";
// import { AdminShell, PageHeader } from "@/components/admin/AdminShell";
// import { RecentActivity } from "./recent-activity";
// import { RequestStats } from "./request-stats";
// import { RequestsPanel } from "./requests-panel";
//
//
// export default async function RequestsPage() {
//   const me = await getSessionUser();
//   if (!me) redirect("/login");
//   // if (me.role === "SUPER_ADMIN") redirect("/admin/approvals");
//   if (me.role === "SUPER_ADMIN") redirect("/admin/dashboard");
//   // Managers keep everything about their tickets in Issues.
//   if (me.role === "PROPERTY_MANAGER") redirect("/dashboard/issues");
//
//   const { items, verificationStatus } = await getMyRequests(me);
//   const counts = countByGroup(items);
//   const firstName = me.name.trim().split(/\s+/)[0] || "Hi";
//
//   return (
//     <AdminShell role={me.role} name={me.name}>
//       <div className="space-y-5">
//         <RequestStats counts={counts} total={items.length} />
//         <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_500px]">
//           <RequestsPanel requests={items} />
//           <RecentActivity requests={items} />
//         </div>
//       </div>
//     </AdminShell>
//   );
// }
