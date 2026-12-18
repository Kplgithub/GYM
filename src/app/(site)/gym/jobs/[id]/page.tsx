import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { requireGym } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { setApplicationStatus, setJobStatus } from "@/app/actions/gym";
import { GymNav } from "@/components/gym/GymNav";
import { PayButton } from "@/components/PayButton";
import { Photo } from "@/components/Photo";
import { OpenToWorkBadge } from "@/components/Cards";
import { APPLICATION_STATUS_LABEL, GENDER_LABEL } from "@/lib/constants";
import { age, cmToFeet, locationLine, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Manage job", robots: { index: false } };

export default async function ManageJob({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; saved?: string; filter?: string }> }) {
  const { gym } = await requireGym();
  const { id } = await params;
  const sp = await searchParams;
  const job = await db.job.findFirst({ where: { id, gymId: gym.id } });
  if (!job) notFound();
  const s = await getSettings();
  const unlocked = !s.pricingEnabled || job.isPaid;
  const apps = await db.application.findMany({
    where: { jobId: job.id, ...(sp.filter ? { status: sp.filter as "APPLIED" } : {}) },
    include: { trainer: { include: { photos: { orderBy: { order: "asc" }, take: 4 } } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-x py-10">
      <GymNav active="" />
      {sp.created && job.status === "ACTIVE" && <p className="mb-6 rounded-xl bg-lime/10 px-4 py-3 text-sm text-lime ring-1 ring-lime/30">Your job is live! Trainers can apply now.</p>}
      {sp.saved && <p className="mb-6 rounded-xl bg-lime/10 px-4 py-3 text-sm text-lime ring-1 ring-lime/30">Saved ✓</p>}

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="h-display text-3xl">{job.title}</h1>
          <p className="text-muted">{locationLine(job.area, job.city, job.state)} · {job.status.replace("_", " ").toLowerCase()}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {job.status === "ACTIVE" && <Link href={`/jobs/${job.slug}`} className="btn-ghost btn-sm">View public post</Link>}
          <Link href={`/gym/jobs/${job.id}/edit`} className="btn-ghost btn-sm">Edit</Link>
          {job.status === "ACTIVE" ? (
            <form action={setJobStatus}><input type="hidden" name="id" value={job.id} /><input type="hidden" name="status" value="CLOSED" /><button className="btn-danger btn-sm">Close job</button></form>
          ) : job.status !== "PENDING_PAYMENT" ? (
            <form action={setJobStatus}><input type="hidden" name="id" value={job.id} /><input type="hidden" name="status" value="REOPEN" /><button className="btn-ghost btn-sm">Re-open</button></form>
          ) : null}
        </div>
      </div>

      {job.status === "PENDING_PAYMENT" && (
        <div className="card mb-8 flex flex-wrap items-center justify-between gap-4 border-lime/40 bg-gradient-to-r from-lime/10 to-transparent p-6">
          <div>
            <h2 className="text-lg font-bold">Publish this job for ₹{s.jobPostPrice}</h2>
            <p className="text-sm text-muted">Live for {s.jobPostDays} days · unlimited applicants · full trainer profiles with phone & email.</p>
          </div>
          <PayButton purpose="JOB_POST" jobId={job.id} label={`Pay ₹${s.jobPostPrice} & publish`} description={`Job post: ${job.title}`} successUrl={`/gym/jobs/${job.id}?created=1`} />
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Applicants ({apps.length})</h2>
        <div className="flex gap-1.5 text-xs">
          {[["", "All"], ["APPLIED", "New"], ["SHORTLISTED", "Shortlisted"], ["HIRED", "Hired"], ["REJECTED", "Rejected"]].map(([v, l]) => (
            <Link key={v} href={`/gym/jobs/${job.id}${v ? `?filter=${v}` : ""}`} className={`rounded-full px-3 py-1.5 ${(sp.filter ?? "") === v ? "bg-white text-black" : "bg-white/5 text-soft"}`}>{l}</Link>
          ))}
        </div>
      </div>

      {apps.length === 0 ? (
        <p className="card p-8 text-center text-muted">No applicants yet. Share your job link on WhatsApp & Instagram to get more trainers.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {apps.map(({ trainer: t, ...a }) => (
            <div key={a.id} className="card overflow-hidden">
              <div className="flex gap-4 p-4 sm:p-5">
                <Photo src={t.profilePhoto} alt={t.fullName} className="h-24 w-24 shrink-0 rounded-2xl" sizes="96px" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/trainers/${t.slug}`} className="text-lg font-bold hover:text-lime">{t.fullName}</Link>
                    {t.openToWork && <OpenToWorkBadge small />}
                  </div>
                  <p className="text-sm text-muted">
                    {[t.gender && GENDER_LABEL[t.gender], age(t.dateOfBirth) && `${age(t.dateOfBirth)} yrs`, `${t.experienceYears} yrs exp`].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-sm text-muted">{locationLine(t.area, t.city)}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                    <span className="chip">H {t.heightCm ? `${t.heightCm}cm (${cmToFeet(t.heightCm)})` : "—"}</span>
                    <span className="chip">W {t.weightKg ?? "—"}kg</span>
                    <span className="chip-lime">BMI {t.bmi ?? "—"}</span>
                    {t.bodyFatPct && <span className="chip">BF {t.bodyFatPct}%</span>}
                  </div>
                </div>
              </div>
              {t.photos.length > 0 && (
                <div className="grid grid-cols-4 gap-1 px-4 sm:px-5">
                  {t.photos.map((p) => <Photo key={p.id} src={p.url} alt={`${t.fullName} physique`} className="aspect-[3/4] rounded-lg" sizes="120px" />)}
                </div>
              )}
              {a.coverNote && <p className="mx-4 mt-3 rounded-xl bg-white/[.04] p-3 text-sm text-soft sm:mx-5">“{a.coverNote}”</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line p-4 sm:px-5">
                {unlocked ? (
                  <>
                    {t.phone && <a href={`tel:+91${t.phone}`} className="btn-ghost btn-sm"><Phone size={14} /> {t.phone}</a>}
                    {t.whatsapp && <a href={`https://wa.me/91${t.whatsapp}`} target="_blank" rel="noopener" className="btn-ghost btn-sm"><MessageCircle size={14} /> WhatsApp</a>}
                    {t.contactEmail && <a href={`mailto:${t.contactEmail}`} className="btn-ghost btn-sm"><Mail size={14} /> {t.contactEmail}</a>}
                  </>
                ) : (
                  <span className="text-sm text-muted">Pay for this post to unlock contact details</span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-black/20 px-4 py-3 sm:px-5">
                <span className="text-xs text-muted">Applied {timeAgo(a.createdAt)} · <b className="text-soft">{APPLICATION_STATUS_LABEL[a.status]}</b></span>
                <div className="flex gap-1.5">
                  {(["SHORTLISTED", "HIRED", "REJECTED"] as const).filter((st) => st !== a.status).map((st) => (
                    <form key={st} action={setApplicationStatus}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value={st} />
                      <button className={`rounded-full px-3 py-1 text-xs font-semibold ${st === "HIRED" ? "bg-lime text-black" : st === "REJECTED" ? "bg-red-500/10 text-red-300" : "bg-sky-500/15 text-sky-300"}`}>
                        {st === "SHORTLISTED" ? "Shortlist" : st === "HIRED" ? "Hire" : "Reject"}
                      </button>
                    </form>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
