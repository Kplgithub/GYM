import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageTitle, Table, Td } from "@/components/admin/Table";
import { daysAgo, inr, timeAgo } from "@/lib/format";

export default async function AdminHome() {
  const since = daysAgo(30);
  const [s, trainers, premium, openToWork, gyms, activeJobs, pendingJobs, apps, revenue, revenue30, recentTrainers, recentPayments, users30] = await Promise.all([
    getSettings(),
    db.trainerProfile.count({ where: { onboardingComplete: true } }),
    db.trainerProfile.count({ where: { premiumUntil: { gt: new Date() } } }),
    db.trainerProfile.count({ where: { onboardingComplete: true, openToWork: true } }),
    db.gymProfile.count({ where: { onboardingComplete: true } }),
    db.job.count({ where: { status: "ACTIVE" } }),
    db.job.count({ where: { status: "PENDING_PAYMENT" } }),
    db.application.count(),
    db.payment.aggregate({ where: { status: "PAID" }, _sum: { amountPaise: true } }),
    db.payment.aggregate({ where: { status: "PAID", createdAt: { gt: since } }, _sum: { amountPaise: true } }),
    db.trainerProfile.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, fullName: true, city: true, slug: true, createdAt: true, onboardingComplete: true } }),
    db.payment.findMany({ where: { status: "PAID" }, orderBy: { createdAt: "desc" }, take: 8, include: { user: { select: { name: true } } } }),
    db.user.count({ where: { createdAt: { gt: since }, role: { not: "ADMIN" } } }),
  ]);

  const cards: [string, string | number, string?][] = [
    ["Trainers onboarded", trainers, `${openToWork} open to work`],
    ["Premium trainers", premium],
    ["Gyms", gyms],
    ["Live jobs", activeJobs, `${pendingJobs} awaiting payment`],
    ["Applications", apps],
    ["New signups (30d)", users30],
    ["Revenue (30d)", inr((revenue30._sum.amountPaise ?? 0) / 100)],
    ["Revenue (all time)", inr((revenue._sum.amountPaise ?? 0) / 100)],
  ];

  return (
    <>
      <PageTitle title="Dashboard" sub={`Pricing is ${s.pricingEnabled ? "ON" : "OFF (site is free)"}`}>
        <Link href="/admin/settings" className={s.pricingEnabled ? "btn-ghost btn-sm" : "btn-primary btn-sm"}>{s.pricingEnabled ? "Pricing settings" : "Turn on pricing"}</Link>
      </PageTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([l, v, sub]) => (
          <div key={l} className="card border-t-4 border-t-brand p-5">
            <div className="text-xs uppercase tracking-wider text-muted">{l}</div>
            <div className="h-display mt-1 text-2xl sm:text-3xl">{v}</div>
            {sub && <div className="text-xs text-muted">{sub}</div>}
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <div>
          <h2 className="mb-3 font-bold">Newest trainers</h2>
          <Table head={["Name", "City", "Status", "Joined"]}>
            {recentTrainers.map((t) => (
              <tr key={t.id}>
                <Td><Link href={`/trainers/${t.slug}`} target="_blank" className="hover:text-brand">{t.fullName}</Link></Td>
                <Td className="text-muted">{t.city ?? "—"}</Td>
                <Td>{t.onboardingComplete ? "Complete" : "In progress"}</Td>
                <Td className="text-muted">{timeAgo(t.createdAt)}</Td>
              </tr>
            ))}
          </Table>
        </div>
        <div>
          <h2 className="mb-3 font-bold">Recent payments</h2>
          <Table head={["User", "For", "Amount", "When"]}>
            {recentPayments.map((p) => (
              <tr key={p.id}>
                <Td>{p.user.name}</Td>
                <Td className="text-muted">{p.purpose === "JOB_POST" ? "Job post" : "Trainer premium"}</Td>
                <Td>{inr(p.amountPaise / 100)}</Td>
                <Td className="text-muted">{timeAgo(p.createdAt)}</Td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    </>
  );
}
