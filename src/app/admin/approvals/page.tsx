import { redirect } from "next/navigation";

// Property approvals are switched off. This route now just sends the Super Admin to the dashboard.
// The original page code is kept below, commented out, so it can be restored later:
// delete this stub, then uncomment the block underneath.
export default function ApprovalsDisabled() {
  redirect("/admin/dashboard");
}

// ----- ORIGINAL PAGE CODE (commented out) -----
// import Link from "next/link";
// import { redirect } from "next/navigation";
// import { Building2, Check, Clock3, Info, XCircle, FileCheck2, ExternalLink, BadgeCheck, CircleAlert } from "lucide-react";
// import { prisma } from "@/lib/db";
// import { requireSuperAdmin } from "@/lib/admin";
// import { AdminShell, PageHeader, Panel } from "@/components/admin/AdminShell";
// import { Chip, toneFor } from "../ui";
// import ApproveButton from "../approve-button";
// import PropertyFilterBar from "@/components/admin/PropertyFilterBar";
// import { TYPE_OPTIONS, applyPropertyFilters, hasFilters, splitFilter } from "@/lib/property-filter";
// import RejectButton from "../reject-button";
// import RequestInfoButton from "../request-info-button";
//
// // Statuses remain selectable without opening the filter panel.
// const STATUS_FILTER = [
//   { value: "PENDING", label: "Awaiting approval" },
//   { value: "NEEDS_MORE_INFO", label: "Needs more information" },
//   { value: "APPROVED", label: "Approved" },
//   { value: "REJECTED", label: "Rejected" },
// ];
// // Old links used ?filter=pending|info|approved|rejected. Send them to ?status=.
// const LEGACY: Record<string, string> = { pending: "PENDING", info: "NEEDS_MORE_INFO", approved: "APPROVED", rejected: "REJECTED" };
// const LABEL = { PENDING: "Awaiting approval", NEEDS_MORE_INFO: "More information needed", APPROVED: "Approved", REJECTED: "Rejected" } as const;
// const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
// const TYPE = { PG: "PG", APARTMENT: "Flat / Apartment", FLAT: "Flat / Apartment", BUILDING: "Building" } as const;
//
// export default async function PropertyApprovals({ searchParams }: { searchParams: Promise<{ filter?: string; status?: string; q?: string; type?: string }> }) {
//   const me = await requireSuperAdmin();
//   const { filter, status, q, type } = await searchParams;
//   if (filter && !status && LEGACY[filter]) redirect(`/admin/approvals?status=${LEGACY[filter]}`);
//   // No status in the URL = every status. status=all = every status. Comma list = multi-select.
//   const allowed = new Set(STATUS_FILTER.map((o) => o.value));
//   const statusList =
//     status === "all" ? undefined
//     : !status ? undefined
//     : (splitFilter(status).filter((s) => allowed.has(s)) as ("PENDING" | "NEEDS_MORE_INFO" | "APPROVED" | "REJECTED")[]);
//   const statusWhere = !statusList ? {} : statusList.length === 1 ? { status: statusList[0] } : statusList.length > 1 ? { status: { in: statusList } } : { status: "PENDING" as const };
//
//   const [allProperties, counts] = await Promise.all([prisma.property.findMany({
//     where: statusWhere,
//     include: {
//       owner: { select: { name: true, ownerProfile: { select: { verificationStatus: true } } } },
//       authorityProof: { select: { id: true } },
//       rooms: { select: { rent: true } },
//       images: { orderBy: { sortOrder: "asc" }, take: 1, select: { path: true } },
//     },
//     orderBy: { updatedAt: "asc" },
//   }), prisma.property.groupBy({ by: ["status"], _count: { _all: true } })]);
//   const countByStatus = Object.fromEntries(counts.map((x) => [x.status, x._count._all])) as Record<string, number>;
//   const total = counts.reduce((sum, x) => sum + x._count._all, 0);
//   const filters = { q, type };
//   const properties = applyPropertyFilters(allProperties, filters);
//   const name = (me as unknown as { name?: string }).name ?? "Admin";
//
//   return (
//     <AdminShell role={me.role} name={name}>
//       <PageHeader title="Property approvals" sub={`${countByStatus.PENDING ?? 0} listings are waiting for approval. ${total} listings in total.`} />
//       <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
//         {[
//           { label: "Awaiting approval", value: countByStatus.PENDING ?? 0, note: "Waiting for you", icon: Clock3, status: "PENDING", tone: "text-primary" },
//           { label: "Needs info", value: countByStatus.NEEDS_MORE_INFO ?? 0, note: "Waiting on owner", icon: Info, status: "NEEDS_MORE_INFO", tone: "text-amber-600" },
//           { label: "Approved", value: countByStatus.APPROVED ?? 0, note: "Live on the site", icon: Check, status: "APPROVED", tone: "text-primary" },
//           { label: "Rejected", value: countByStatus.REJECTED ?? 0, note: "Not listed", icon: XCircle, status: "REJECTED", tone: "text-destructive" },
//         ].map((item) => <Link key={item.status} href={`/admin/approvals?status=${item.status}`} className={`rounded-3xl bg-background p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${status === item.status || (!status && item.status === "PENDING") ? "ring-2 ring-primary" : "ring-1 ring-black/5"}`}>
//           <div className={`flex items-center gap-2 text-sm ${item.tone}`}><item.icon className="h-4 w-4" />{item.label}</div>
//           <p className="mt-2 text-3xl font-semibold">{item.value}</p><p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
//         </Link>)}
//       </div>
//       <div className="mb-4 flex flex-wrap gap-2 rounded-3xl bg-background p-3 shadow-sm">
//         {[
//           { value: "all", label: "All", count: total },
//           ...STATUS_FILTER.map((option) => ({ value: option.value, label: option.label, count: countByStatus[option.value] ?? 0 })),
//         ].map((tab) => {
//           const selected = (status ?? "all") === tab.value;
//           return <Link key={tab.value} href={tab.value === "all" ? "/admin/approvals?status=all" : `/admin/approvals?status=${tab.value}`} className={`rounded-full px-4 py-2 text-sm transition-colors ${selected ? "bg-primary text-primary-foreground" : "bg-cream hover:bg-cream/70"}`}>
//             {tab.label} <span className={selected ? "opacity-80" : "text-muted-foreground"}>{tab.count}</span>
//           </Link>;
//         })}
//       </div>
//       <PropertyFilterBar groups={[{ key: "type", label: "Property type", options: TYPE_OPTIONS }]} placeholder="Search name, city or owner" />
//       {properties.length === 0 ? (
//         <Panel><p className="text-muted-foreground">{allProperties.length > 0 && hasFilters(filters) ? "No properties match your search or filters." : "Nothing here."}</p></Panel>
//       ) : (
//         <Panel className="overflow-x-auto p-3 md:p-5">
//           <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
//             <thead><tr className="border-b border-border bg-cream/70 text-xs text-muted-foreground">
//               {["Property", "Owner", "Listing", "Waiting", "Status", "Actions"].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}
//             </tr></thead>
//             <tbody>
//           {properties.map((p) => {
//             const cover = p.images[0]?.path;
//             const rents = p.rooms.map((r) => r.rent).filter((n) => n > 0);
//             const rentText = rents.length ? (Math.min(...rents) === Math.max(...rents) ? inr(rents[0]) : `${inr(Math.min(...rents))}+`) : "—";
//             const unitWord = p.type === "BUILDING" ? "Flats" : p.type === "PG" ? "Rooms" : "Units";
//             const typeText = `${TYPE[p.type]}${p.sharing && p.type !== "PG" && p.type !== "BUILDING" ? " (sharing)" : ""}`;
//             const waiting = p.reviewedAt ?? p.createdAt;
//             const ageDays = Math.max(0, Math.floor((Date.now() - waiting.getTime()) / 86_400_000));
//             return (
//               <tr key={p.id} className="border-b border-border/80 last:border-0 hover:bg-cream/30">
//                 <td className="px-3 py-3"><div className="flex min-w-[230px] items-center gap-3">
//                   <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-cream text-muted-foreground">{cover ? <img src={`/api/uploads/${cover}`} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-6 w-6" />}</div>
//                   <div className="min-w-0"><p className="truncate font-medium text-foreground">{p.name}</p><p className="truncate text-xs text-muted-foreground">{typeText} · {p.city}</p></div>
//                 </div></td>
//                 <td className="px-3 py-3"><span className="block max-w-36 truncate">{p.owner.name}</span><span className={`inline-flex items-center gap-1 text-xs ${p.owner.ownerProfile?.verificationStatus === "VERIFIED" ? "text-primary" : "text-muted-foreground"}`}>
//                   {p.owner.ownerProfile?.verificationStatus === "VERIFIED" ? <><BadgeCheck className="h-3.5 w-3.5" />KYC verified</> : <><CircleAlert className="h-3.5 w-3.5" />KYC not verified</>}
//                 </span><span className="block text-xs text-muted-foreground">{p.authorityProof ? "Proof uploaded" : "No proof"}</span></td>
//                 <td className="px-3 py-3 whitespace-nowrap">{p.rooms.length} {unitWord.toLowerCase()} · {rentText}<div className="text-xs text-muted-foreground">{p.authorityProof ? "Ownership proof on file" : "Proof missing"}</div></td>
//                 <td className="px-3 py-3 whitespace-nowrap">{ageDays === 0 ? "Today" : `${ageDays} ${ageDays === 1 ? "day" : "days"} ago`}</td>
//                 <td className="px-3 py-3"><Chip tone={toneFor(p.status)}>{LABEL[p.status]}</Chip></td>
//                 <td className="px-3 py-3">
//                   {p.status === "APPROVED" ? (
//                     <div className="flex items-center gap-3">
//                       <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-primary"><Check className="h-4 w-4" />Live</span>
//                       <Link href={`/admin/properties/${p.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-cream px-4 py-2 text-xs font-medium hover:bg-cream/70">Open <ExternalLink className="h-3.5 w-3.5" /></Link>
//                     </div>
//                   ) : p.status === "REJECTED" ? (
//                     <Chip tone="bad">Rejected</Chip>
//                   ) : (
//                     <div className="flex items-center gap-2">
//                       <ApproveButton propertyId={p.id} />
//                       <RejectButton propertyId={p.id} />
//                       <RequestInfoButton propertyId={p.id} disabled={p.status === "NEEDS_MORE_INFO"} />
//                       <Link href={`/admin/approvals/${p.id}`} className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-cream px-4 py-2 text-xs font-medium hover:bg-cream/70"><FileCheck2 className="h-3.5 w-3.5" />Review</Link>
//                     </div>
//                   )}
//                 </td>
//               </tr>
//             );
//           })}
//             </tbody>
//           </table>
//         </Panel>
//       )}
//     </AdminShell>
//   );
// }
