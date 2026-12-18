import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Sparkles } from "lucide-react";
import { requireGym } from "@/lib/auth";
import { db } from "@/lib/db";
import { expireOldJobs } from "@/lib/access";
import { GymNav } from "@/components/gym/GymNav";
import { Empty } from "@/components/Empty";
import { locationLine, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Gym dashboard", robots: { index: false } };

const STATUS: Record<string, [string, string]> = {
  ACTIVE: ["Live", "bg-lime/15 text-lime"],
  PENDING_PAYMENT: ["Payment pending", "bg-ember/15 text-orange-200"],
  CLOSED: ["Closed", "bg-white/10 text-muted"],
  EXPIRED: ["Expired", "bg-white/10 text-muted"],
};

export default async function GymHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { gym } = await requireGym();
  if (!gym.onboardingComplete) redirect("/gym/onboarding");
  await expireOldJobs();
  const { welcome } = await searchParams;
  const jobs = await db.job.findMany({
    where: { gymId: gym.id },
    include: { _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
  });
  const live = jobs.filter((j) => j.status === "ACTIVE").length;
  const totalApps = jobs.reduce((n, j) => n + j._count.applications, 0);
  const nearby = await db.trainerProfile.count({ where: { citySlug: gym.citySlug, onboardingComplete: true, openToWork: true } });

  return (
    <div className="container-x py-10">
      <GymNav active="/gym" />
      {welcome && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-lime/40 bg-lime/10 p-4 text-sm">
          <Sparkles className="shrink-0 text-lime" size={18} /> {gym.name} is registered. Post your first vacancy to start receiving trainer applications.
        </div>
      )}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-display text-3xl">{gym.name}</h1>
          <p className="text-muted">{locationLine(gym.area, gym.city, gym.state)}</p>
        </div>
        <Link href="/gym/jobs/new" className="btn-primary"><Plus size={16} /> Post a job</Link>
      </div>
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          [live, "Live jobs"],
          [jobs.length, "Total posts"],
          [totalApps, "Applications"],
          [nearby, `Open-to-work trainers in ${gym.city}`],
        ].map(([n, l]) => (
          <div key={String(l)} className="card p-5">
            <div className="h-display text-3xl">{n}</div>
            <div className="text-sm text-muted">{l}</div>
          </div>
        ))}
      </div>
      <h2 className="mb-3 font-bold">Your job posts</h2>
      {jobs.length === 0 ? (
        <Empty title="No job posts yet" text="Post a vacancy and trainers near you can apply instantly." href="/gym/jobs/new" cta="Post a job" />
      ) : (
        <div className="space-y-3">
          {jobs.map((j) => (
            <Link key={j.id} href={`/gym/jobs/${j.id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-lime/50 sm:p-5">
              <div>
                <h3 className="font-bold">{j.title}</h3>
                <p className="text-sm text-muted">{locationLine(j.area, j.city)} · posted {timeAgo(j.createdAt)}{j.expiresAt && j.status === "ACTIVE" ? ` · live till ${j.expiresAt.toLocaleDateString("en-IN")}` : ""}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm"><b>{j._count.applications}</b> <span className="text-muted">applicants</span></span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS[j.status][1]}`}>{STATUS[j.status][0]}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
