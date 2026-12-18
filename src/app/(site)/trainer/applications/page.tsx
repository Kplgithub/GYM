import type { Metadata } from "next";
import Link from "next/link";
import { requireTrainer } from "@/lib/auth";
import { db } from "@/lib/db";
import { withdrawApplication } from "@/app/actions/trainer";
import { TrainerNav } from "@/components/trainer/TrainerNav";
import { Empty } from "@/components/Empty";
import { APPLICATION_STATUS_LABEL } from "@/lib/constants";
import { locationLine, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "My applications", robots: { index: false } };

const tone: Record<string, string> = {
  APPLIED: "bg-white/10 text-soft",
  SHORTLISTED: "bg-sky-500/15 text-sky-300",
  REJECTED: "bg-red-500/10 text-red-300",
  HIRED: "bg-lime/15 text-lime",
};

export default async function Applications() {
  const { trainer } = await requireTrainer();
  const apps = await db.application.findMany({
    where: { trainerId: trainer.id },
    include: { job: { include: { gym: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="container-x py-10">
      <TrainerNav active="/trainer/applications" />
      {apps.length === 0 ? (
        <Empty title="No applications yet" text="Find a gym that fits you and apply in one tap." href="/jobs" cta="Browse jobs" />
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <div key={a.id} className="card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
              <div>
                <Link href={`/jobs/${a.job.slug}`} className="font-bold hover:text-lime">{a.job.title}</Link>
                <p className="text-sm text-muted">
                  {a.job.gym.name} · {locationLine(a.job.area, a.job.city)} · applied {timeAgo(a.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone[a.status]}`}>{APPLICATION_STATUS_LABEL[a.status]}</span>
                {a.status === "APPLIED" && (
                  <form action={withdrawApplication}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="text-xs text-muted hover:text-red-300">Withdraw</button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
