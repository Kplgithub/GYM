import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Crown, Eye, EyeOff, Sparkles } from "lucide-react";
import { requireTrainer } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { activeJobWhere, isPremium } from "@/lib/access";
import { toggleOpenToWork } from "@/app/actions/trainer";
import { JobCard, OpenToWorkBadge } from "@/components/Cards";
import { Photo } from "@/components/Photo";
import { SubmitButton } from "@/components/SubmitButton";
import { locationLine } from "@/lib/format";

export const metadata: Metadata = { title: "Trainer dashboard", robots: { index: false } };

export default async function TrainerHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { trainer } = await requireTrainer();
  if (!trainer.onboardingComplete) redirect("/trainer/onboarding");
  const { welcome } = await searchParams;
  const settings = await getSettings();
  const premium = isPremium(trainer);
  const live = !settings.pricingEnabled || premium;
  const visible = live && trainer.openToWork && !trainer.isHidden;

  const hiredBy = trainer.hiredByGymId && !trainer.openToWork ? await db.gymProfile.findUnique({ where: { id: trainer.hiredByGymId }, select: { name: true } }) : null;
  const [apps, jobs] = await Promise.all([
    db.application.count({ where: { trainerId: trainer.id } }),
    db.job.findMany({
      where: { ...activeJobWhere(), citySlug: trainer.citySlug ?? undefined },
      include: { gym: { select: { name: true, logo: true, isVerified: true } } },
      orderBy: { publishedAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      {welcome && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-brand/40 bg-brand/10 p-4 text-sm">
          <Sparkles className="shrink-0 text-brand" size={18} /> Your profile is ready! {live ? "Gyms can now discover you." : "Go premium to make it visible to gyms and start applying."}
        </div>
      )}
      {hiredBy && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-work/10 p-4 text-sm ring-1 ring-work/25">
          <p className="text-emerald-900"><b>Congratulations! {hiredBy.name} marked you as hired.</b> Your profile is no longer open to work{settings.pricingEnabled ? " and your premium plan has ended" : ""}.</p>
          <span className="text-emerald-900">{settings.pricingEnabled ? "Looking again? Take premium and turn Open to work on." : "Looking again? Turn Open to work on below."}</span>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card self-start overflow-hidden lg:col-span-1">
          <div className="relative aspect-[4/3]">
            <Photo src={trainer.profilePhoto} alt={trainer.fullName} className="h-full w-full" priority />
            {trainer.openToWork && live && (
              <div className="absolute left-3 top-3"><OpenToWorkBadge /></div>
            )}
          </div>
          <div className="space-y-3 p-5">
            <div>
              <h1 className="text-xl font-bold">{trainer.fullName}</h1>
              <p className="text-sm text-muted">{locationLine(trainer.area, trainer.city, trainer.state)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/trainers/${trainer.slug}`} className="btn-ghost btn-sm">Preview my profile</Link>
              <Link href="/trainer/profile" className="btn-ghost btn-sm">Edit</Link>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {visible ? <Eye className="mt-0.5 text-brand" /> : <EyeOff className="mt-0.5 text-muted" />}
                <div>
                  <h2 className="font-bold">{trainer.openToWork ? "You're open to work" : "Open to work is off"}</h2>
                  <p className="text-sm text-muted">
                    {visible
                      ? "Your profile appears in gym searches with the Open to work badge."
                      : !live
                        ? "Your profile is hidden from gyms until you activate Premium."
                        : "Turn it on so gyms can see you're available."}
                  </p>
                </div>
              </div>
              <form action={toggleOpenToWork}>
                <input type="hidden" name="on" value={trainer.openToWork ? "0" : "1"} />
                <SubmitButton className={trainer.openToWork ? "btn-ghost" : "btn-primary"}>
                  {trainer.openToWork ? "Mark as engaged" : "Set open to work"}
                </SubmitButton>
              </form>
            </div>
          </div>

          {settings.pricingEnabled && (
            <div className={`card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 ${premium ? "" : "border-brand/40 bg-gradient-to-r from-brand/10 to-transparent"}`}>
              <div className="flex items-start gap-3">
                <Crown className="mt-0.5 text-brand" />
                <div>
                  <h2 className="font-bold">{premium ? "Premium active" : "Go Premium"}</h2>
                  <p className="text-sm text-muted">
                    {premium
                      ? `Valid till ${trainer.premiumUntil!.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`
                      : `Show your profile to gyms and apply to unlimited jobs for ₹${settings.trainerPremiumPrice}/month.`}
                  </p>
                </div>
              </div>
              <Link href="/trainer/premium" className={premium ? "btn-ghost" : "btn-primary"}>
                {premium ? "Extend" : "Upgrade now"}
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Link href="/trainer/applications" className="card p-5 hover:border-brand/50">
              <div className="h-display text-3xl">{apps}</div>
              <div className="text-sm text-muted">Applications sent</div>
            </Link>
            <Link href="/trainer/jobs" className="card p-5 hover:border-brand/50">
              <div className="h-display text-3xl">{jobs.length}</div>
              <div className="text-sm text-muted">New jobs in {trainer.city}</div>
            </Link>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold">Jobs near you</h2>
              <Link href="/trainer/jobs" className="link text-sm">See all</Link>
            </div>
            <div className="space-y-3">
              {jobs.length ? jobs.map((j) => <JobCard key={j.id} j={j} />) : <p className="text-sm text-muted">No open jobs in your city yet. We&apos;ll show them here as gyms post.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
