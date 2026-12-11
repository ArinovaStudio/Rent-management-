import Link from "next/link";
import { CalendarCheck, MessageSquare } from "lucide-react";
import { prisma } from "@/lib/db";
import { inboxPropertyWhere } from "@/lib/inbox";
import { Panel } from "@/components/admin/AdminShell";

export default async function InboxSummary({ me }: { me: { id: string; role: string } }) {
  const where = { property: inboxPropertyWhere(me) };
  const [pending, approved, unaddressed, addressed] = await Promise.all([
    prisma.visitRequest.count({ where: { ...where, respondedAt: null } }),
    prisma.visitRequest.count({ where: { ...where, response: { path: ["kind"], equals: "confirm" } } }),
    prisma.inquiry.count({ where: { ...where, respondedAt: null } }),
    prisma.inquiry.count({ where: { ...where, respondedAt: { not: null } } }),
  ]);

  const cards = [
    { href: "/dashboard/inbox?tab=visits", title: "Scheduled visits", Icon: CalendarCheck, stats: [{ label: "Pending", n: pending, hot: pending > 0 }, { label: "Approved", n: approved }] },
    { href: "/dashboard/inbox?tab=inquiries", title: "Inquiries", Icon: MessageSquare, stats: [{ label: "Unaddressed", n: unaddressed, hot: unaddressed > 0 }, { label: "Addressed", n: addressed }] },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {cards.map(({ href, title, Icon, stats }) => (
        <Link key={title} href={href} className="block">
          <Panel className="p-4 transition-colors hover:bg-cream/40 md:p-5">
            <p className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4 text-primary" />{title}</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl bg-cream/60 px-3 py-3">
                  <p className={`text-2xl font-semibold ${s.hot ? "text-primary" : ""}`}>{s.n}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </Panel>
        </Link>
      ))}
    </div>
  );
}