import { redirect } from "next/navigation";

// Property approvals are switched off. This route now just sends the Super Admin to the dashboard.
// The original page code is kept below, commented out, so it can be restored later:
// delete this stub, then uncomment the block underneath.
export default function ApprovalsDisabled() {
  redirect("/admin/dashboard");
}

// ----- ORIGINAL PAGE CODE (commented out) -----
// import Link from "next/link";
// import BackButton from "@/components/BackButton";
// import { notFound } from "next/navigation";
// import { AlertTriangle, ArrowLeft, Bath, BedDouble, Check, Circle, ExternalLink, FileCheck2, FileText, MapPin, Ruler, X, XCircle } from "lucide-react";
// import type { ReactNode } from "react";
// import { prisma } from "@/lib/db";
// import { requireSuperAdmin } from "@/lib/admin";
// import { STATUS_LABEL as OWNER_STATUS } from "@/lib/owner-status";
// import { AdminShell, Panel } from "@/components/admin/AdminShell";
// import { ACTIVITY_ACTIONS } from "@/lib/activity";
// import { Chip, toneFor } from "../../ui";
// import ReviewPanel from "../../review-panel";
//
// const LABEL = { PENDING: "Awaiting approval", NEEDS_MORE_INFO: "More information needed", APPROVED: "Approved", REJECTED: "Rejected" } as const;
// const TYPE = { PG: "PG", APARTMENT: "Flat / Apartment", FLAT: "Flat / Apartment", BUILDING: "Building" } as const;
// const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
// const fmt = (d: Date) => d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
// const softCard = "rounded-[1.5rem] bg-background p-5 shadow-sm md:p-6";
//
// export default async function PropertyReview({ params }: { params: Promise<{ id: string }> }) {
//   const me = await requireSuperAdmin();
//   const { id } = await params;
//   const p = await prisma.property.findUnique({
//     where: { id },
//     include: {
//       owner: { select: { name: true, email: true, ownerProfile: { select: { id: true, verificationStatus: true } } } },
//       rooms: { orderBy: [{ floor: "asc" }, { label: "asc" }] },
//       images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }, documents: true, authorityProof: true,
//       coOwners: { include: { user: { select: { name: true, email: true, ownerProfile: { select: { id: true, verificationStatus: true } } } }, documents: { orderBy: { uploadedAt: "desc" } } } },
//     },
//   });
//   if (!p) notFound();
//   const history = await prisma.auditEvent.findMany({ where: { subjectType: "PROPERTY", subjectId: p.id, action: { notIn: ACTIVITY_ACTIONS } }, orderBy: { createdAt: "asc" } });
//   const actorIds = [...new Set(history.map((event) => event.actorId))];
//   const actors = actorIds.length ? await prisma.user.findMany({ where: { id: { in: actorIds } }, select: { id: true, name: true } }) : [];
//   const actorName = new Map(actors.map((actor) => [actor.id, actor.name]));
//   const ownerProfile = p.owner.ownerProfile;
//   const submitted = p.createdAt;
//   const name = me.name ?? "Admin";
//   const rents = p.rooms.map((room) => room.rent).filter((rent) => rent > 0);
//   const minRent = rents.length ? Math.min(...rents) : null;
//   const maxRent = rents.length ? Math.max(...rents) : null;
//   const rentSummary = minRent === null || maxRent === null ? "—" : minRent === maxRent ? INR.format(minRent) : `${INR.format(minRent)} – ${INR.format(maxRent)}`;
//   const complete = p.status !== "PENDING";
//
//   return (
//     <AdminShell role={me.role} name={name}>
//       <div className="mx-auto max-w-[1440px]">
//         <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
//           <BackButton fallback="/admin/approvals" aria-label="Back to property approvals" className="flex h-10 w-10 items-center justify-center rounded-full bg-background hover:bg-cream"><ArrowLeft className="h-4 w-4" /></BackButton>
//           <span className="text-muted-foreground">Property approvals /</span><span className="font-medium">{p.name}</span>
//         </div>
//
//         <div className="mb-4 flex items-center rounded-[1.5rem] bg-background px-5 py-4 shadow-sm md:px-8">
//           <div className="flex flex-1 items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" /></span><span className="text-sm font-medium">Submitted</span></div>
//           <div className="h-px flex-1 bg-primary" />
//           <div className="flex flex-1 items-center justify-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-semibold text-ink-foreground">2</span><span className="text-sm font-medium">Review</span></div>
//           <div className="h-px flex-1 bg-cream" />
//           <div className="flex flex-1 items-center justify-end gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${complete ? "bg-primary text-primary-foreground" : "bg-cream text-muted-foreground"}`}>{complete ? <Check className="h-4 w-4" /> : "3"}</span><span className="text-sm text-muted-foreground">Decision</span></div>
//         </div>
//
//         <div className="grid items-start gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
//           <aside className="space-y-4">
//             <section className="overflow-hidden rounded-[1.5rem] bg-background shadow-sm">
//               <div className="relative h-36 bg-gradient-to-br from-emerald-800/45 to-primary/90">
//                 {p.images[0] ? <img src={`/api/uploads/${p.images[0].path}`} alt={`${p.name} preview`} className="h-full w-full object-cover" /> : <div className="absolute bottom-0 left-1/4 h-24 w-1/2 bg-white/55"><div className="mx-auto mt-7 h-12 w-5 bg-white/80" /></div>}
//               </div>
//               <div className="p-5">
//                 <h1 className="text-xl font-semibold tracking-tight">{p.name}</h1>
//                 <div className="mt-2 flex flex-wrap gap-2"><Chip tone={toneFor(p.status)}>{LABEL[p.status]}</Chip><span className="rounded-full bg-cream px-3 py-1 text-xs">{TYPE[p.type]}</span></div>
//                 <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{p.address}, {p.city}</p>
//                 <div className="mt-4 grid grid-cols-2 gap-3 border-t border-cream pt-4 text-sm">
//                   <div><span className="text-xs text-muted-foreground">{p.type === "BUILDING" ? "Flats" : "Units"}</span><p className="mt-1 font-semibold">{p.rooms.length}</p></div>
//                   <div><span className="text-xs text-muted-foreground">Rent / month</span><p className="mt-1 font-semibold">{rentSummary}</p></div>
//                 </div>
//               </div>
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">Owner</h2>
//               <p className="mt-3 font-medium">{p.owner.name}</p><p className="text-xs text-muted-foreground">{p.owner.email}</p>
//               <div className="mt-3 flex flex-wrap items-center gap-2">
//                 {ownerProfile ? <><Chip tone={toneFor(ownerProfile.verificationStatus)}>{ownerProfile.verificationStatus === "VERIFIED" ? "KYC verified" : "KYC not verified"}</Chip><Link href={`/admin/kyc/${ownerProfile.id}`} className="text-xs font-semibold text-primary hover:underline">Open KYC</Link></> : <span className="text-xs text-muted-foreground">No KYC profile</span>}
//               </div>
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">Review checklist</h2>
//               <ul className="mt-4 space-y-3 text-sm">
//                 <Checklist ok={p.images.length > 0} label="Photos" detail={`${p.images.length} uploaded`} />
//                 <Checklist ok={p.rooms.length > 0} label="Flats added" detail={`${p.rooms.length} ${p.type === "BUILDING" ? "flats" : "units"}`} />
//                 <Checklist ok={Boolean(p.authorityProof)} label="Ownership / authority proof" detail={p.authorityProof ? "Uploaded" : "Missing"} />
//                 <Checklist ok={ownerProfile?.verificationStatus === "VERIFIED"} label="Owner KYC verified" detail={ownerProfile ? OWNER_STATUS[ownerProfile.verificationStatus] : "No KYC profile"} />
//                 {p.coOwners.map((coOwner) => <Checklist key={coOwner.id} ok={coOwner.documents.length > 0} label={`${coOwner.user.name} proof`} detail={coOwner.documents.length ? `${coOwner.documents.length} uploaded` : "No proof submitted"} />)}
//                 {!p.coOwners.length && <Checklist ok label="Co-owner proofs" detail="No co-owners listed" />}
//               </ul>
//             </section>
//           </aside>
//
//           <div className="min-w-0 space-y-4">
//             <section className={softCard}>
//               <h2 className="font-semibold">Decision</h2>
//               <p className="mt-1 text-sm text-muted-foreground">Account verification doesn&apos;t approve this property. Check the proof below.</p>
//               {p.reviewNote && p.reviewedAt && <div className="mt-3 flex gap-2 rounded-full bg-cream px-4 py-2.5 text-xs"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" /><span><strong>Last note to owner ({fmt(p.reviewedAt)}{actorName.get(p.reviewedById ?? "") ? ` by ${actorName.get(p.reviewedById ?? "")}` : ""}):</strong> {p.reviewNote}</span></div>}
//               <div className="mt-4"><ReviewPanel url={`/api/admin/properties/${p.id}/review`} options={[
//                 p.status === "APPROVED" ? { action: "APPROVE", label: "Approve", needsNote: false, doneLabel: "Approved" } : { action: "APPROVE", label: "Approve", needsNote: false },
//                 { action: "REJECT", label: "Reject", needsNote: true },
//                 ...(p.status === "APPROVED" ? [] : [{ action: "REQUEST_INFO", label: "Request more information", needsNote: true, ...(p.status === "NEEDS_MORE_INFO" ? { doneLabel: "More information already requested" } : {}) }]),
//               ]} />
//               </div>
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">Details</h2>
//               {p.description && <p className="mt-3 rounded-2xl bg-cream/60 px-4 py-3 text-sm">{p.description}</p>}
//               <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
//                 <Metric icon={<BedDouble className="h-4 w-4" />} label="Bedrooms" value={p.bedrooms?.toString() ?? "—"} />
//                 <Metric icon={<Bath className="h-4 w-4" />} label="Bathrooms" value={p.bathrooms?.toString() ?? "—"} />
//                 <Metric icon={<Ruler className="h-4 w-4" />} label="Area" value={p.areaSqft != null ? `${p.areaSqft.toLocaleString("en-IN")} sq ft` : "—"} />
//                 <Metric icon={<Circle className="h-4 w-4" />} label="Floors" value={p.floors?.toString() ?? "—"} />
//               </div>
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">Photos</h2><p className="mt-0.5 text-xs text-muted-foreground">{p.images.length} {p.images.length === 1 ? "photo" : "photos"}</p>
//               {p.images.length ? <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{p.images.map((image) => <a key={image.id} href={`/api/uploads/${image.path}`} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-2xl bg-cream"><img src={`/api/uploads/${image.path}`} alt={`${p.name} property photo`} className="h-24 w-full object-cover transition group-hover:scale-105 sm:h-28" /></a>)}</div> : <p className="mt-3 rounded-2xl bg-cream px-4 py-3 text-sm text-muted-foreground">No photos uploaded.</p>}
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">{p.type === "BUILDING" ? "Flats" : "Units"}</h2>
//               {p.rooms.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No flats or units have been added.</p> : <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[520px] text-left text-sm"><thead><tr className="bg-cream/70 text-xs text-muted-foreground">{["Name", "Floor", "Capacity", "Rent / mo"].map((label) => <th key={label} className="px-3 py-2.5 font-medium first:rounded-l-xl last:rounded-r-xl">{label}</th>)}</tr></thead><tbody>{p.rooms.map((room) => <tr key={room.id} className="border-b border-cream last:border-0"><td className="px-3 py-2.5 font-medium">{room.label}</td><td className="px-3 py-2.5">{room.floor ?? "—"}</td><td className="px-3 py-2.5">{room.capacity}</td><td className="px-3 py-2.5 text-right">{INR.format(room.rent)}</td></tr>)}</tbody></table></div>}
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">Documents</h2><p className="text-xs text-muted-foreground">Open in a new tab</p>
//               <div className="mt-3 grid gap-2 sm:grid-cols-2">
//                 {p.authorityProof && <DocumentLink href={`/api/property-authority/${p.id}`} title="Ownership / authority proof" name={p.authorityProof.originalName} />}
//                 {p.documents.map((document) => <DocumentLink key={document.id} href={`/api/uploads/${document.path}`} title={document.name} name={document.name} />)}
//                 {!p.authorityProof && p.documents.length === 0 && <p className="rounded-2xl bg-cream/60 px-4 py-3 text-sm text-muted-foreground">No property documents uploaded.</p>}
//               </div>
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">Co-owners</h2><p className="text-xs text-muted-foreground">Each co-owner submits their own proof</p>
//               <div className="mt-3 space-y-2">
//                 {p.coOwners.length ? p.coOwners.map((assignment) => <div key={assignment.id} className="rounded-2xl bg-cream/50 p-4">
//                   <div className="flex flex-wrap items-center gap-2"><span className="mr-auto font-medium">{assignment.user.name}<span className="ml-2 text-xs font-normal text-muted-foreground">{assignment.user.email}</span></span><Chip tone={toneFor(assignment.user.ownerProfile?.verificationStatus ?? "CONTACT_PENDING")}>{assignment.user.ownerProfile?.verificationStatus === "VERIFIED" ? "KYC verified" : "KYC not verified"}</Chip>{assignment.user.ownerProfile && <Link href={`/admin/kyc/${assignment.user.ownerProfile.id}`} className="text-xs font-semibold text-primary hover:underline">Open KYC</Link>}</div>
//                   <p className="mt-2 text-xs text-muted-foreground">{assignment.documents.length ? assignment.documents.map((document) => <a key={document.id} href={`/api/co-owner-documents/${document.id}`} target="_blank" rel="noreferrer" className="mr-3 inline-flex items-center gap-1 text-primary hover:underline"><FileText className="h-3 w-3" />{document.name} ({document.originalName})</a>) : "No co-owner proof submitted yet."}</p>
//                 </div>) : <p className="rounded-2xl bg-cream/50 p-4 text-sm text-muted-foreground">No co-owners listed.</p>}
//               </div>
//             </section>
//
//             <section className={softCard}>
//               <h2 className="font-semibold">Approval history</h2><p className="text-xs text-muted-foreground">Every decision on this listing</p>
//               {history.length ? <ol className="mt-4 space-y-4">{history.map((event) => <li key={event.id} className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">{event.toStatus === "APPROVED" ? <Check className="h-4 w-4" /> : event.toStatus === "REJECTED" ? <X className="h-4 w-4" /> : <FileCheck2 className="h-4 w-4" />}</span><div className="min-w-0 text-sm"><p className="font-medium">{actorName.get(event.actorId) ?? "Owner"} · {event.action.replace(/_/g, " ").toLowerCase()}</p><p className="text-xs text-muted-foreground">{fmt(event.createdAt)} · {event.fromStatus.toLowerCase().replace(/_/g, " ")} → {event.toStatus.toLowerCase().replace(/_/g, " ")}</p>{event.note && <p className="mt-1 rounded-xl bg-cream/70 px-3 py-2 text-xs">“{event.note}”</p>}</div></li>)}</ol> : <p className="mt-3 text-sm text-muted-foreground">Submitted {fmt(submitted)} · No review actions yet.</p>}
//             </section>
//           </div>
//         </div>
//       </div>
//     </AdminShell>
//   );
// }
//
// function Checklist({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
//   return <li className="flex items-start gap-2.5"><span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${ok ? "bg-primary text-primary-foreground" : "bg-rose-100 text-rose-600"}`}>{ok ? <Check className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}</span><span><span className="block font-medium leading-5">{label}</span><span className="block text-xs text-muted-foreground">{detail}</span></span></li>;
// }
//
// function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
//   return <div className="rounded-2xl bg-cream/60 px-3 py-2"><span className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</span><span className="mt-0.5 block text-sm font-medium">{value}</span></div>;
// }
//
// function DocumentLink({ href, title, name }: { href: string; title: string; name: string }) {
//   return <a href={href} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3 rounded-2xl bg-cream/60 px-3 py-3 hover:bg-cream"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background text-primary"><FileText className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{title}</span><span className="block truncate text-xs text-muted-foreground">{name}</span></span><ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" /></a>;
// }
