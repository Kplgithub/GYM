import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, AtSign, BadgeCheck, Lock, Mail, MapPin, MessageCircle, MessageSquare, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { getAdmin, getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { gymCanSeeContacts, isPremium } from "@/lib/access";
import { Gallery } from "@/components/trainer/Gallery";
import { OpenToWorkBadge, TrainerCard } from "@/components/Cards";
import { startConversation } from "@/app/actions/messages";
import { HireButton } from "@/components/gym/HireButton";
import { EMPLOYMENT_LABEL, GENDER_LABEL } from "@/lib/constants";
import { age, bmiLabel, cmToFeet, locationLine, salaryRange } from "@/lib/format";
import { trainerCardSelect } from "@/lib/search";

const getTrainer = cache((slug: string) =>
  db.trainerProfile.findUnique({ where: { slug }, include: { photos: { orderBy: { order: "asc" } }, user: { select: { isBlocked: true } } } })
);

async function isPublic(t: NonNullable<Awaited<ReturnType<typeof getTrainer>>>) {
  const s = await getSettings();
  return t.onboardingComplete && !t.isHidden && !t.user.isBlocked && (!s.pricingEnabled || isPremium(t));
}

export const metadata: Metadata = { title: "Trainer profile", robots: { index: false } };

export default async function TrainerProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [user, admin, s] = await Promise.all([getUser(), getAdmin(), getSettings()]);
  if (!user && !admin) redirect(`/login?next=${encodeURIComponent(`/trainers/${slug}`)}`);
  const t = await getTrainer(slug);
  if (!t) notFound();
  const owner = user?.trainer?.id === t.id;
  const gym = user?.role === "GYM" ? user.gym : null;
  const [applied, convo] = gym
    ? await Promise.all([
        db.application.findFirst({ where: { trainerId: t.id, job: { gymId: gym.id } }, include: { job: true } }),
        db.conversation.findUnique({ where: { gymId_trainerId: { gymId: gym.id, trainerId: t.id } }, select: { id: true } }),
      ])
    : [null, null];
  const pub = await isPublic(t);
  // Gyms browse only open-to-work trainers; they keep access to trainers who applied, they messaged, or they hired.
  const gymAccess = !!gym && ((pub && t.openToWork) || !!applied || !!convo || t.hiredByGymId === gym.id);
  if (!owner && !admin && !gymAccess) notFound();
  const gymUnlocked = gym ? await gymCanSeeContacts(gym) : false;

  const canSeeContact = owner || !!admin || (gym ? gymUnlocked || (!!applied && (!s.pricingEnabled || applied.job.isPaid)) : false);
  const canMessage = !!gym && (gymUnlocked || !!convo || (!!applied && (!s.pricingEnabled || applied.job.isPaid)));
  const hiredHere = !!gym && t.hiredByGymId === gym.id;

  const images = [...new Set([t.profilePhoto, ...t.photos.map((p) => p.url)].filter(Boolean) as string[])];
  const years = age(t.dateOfBirth);
  const stats: [string, string][] = [
    ["Height", t.heightCm ? `${t.heightCm} cm · ${cmToFeet(t.heightCm)}` : "—"],
    ["Weight", t.weightKg ? `${t.weightKg} kg` : "—"],
    ["BMI", t.bmi ? `${t.bmi} · ${bmiLabel(t.bmi)}` : "—"],
    ["Body fat", t.bodyFatPct ? `${t.bodyFatPct}%` : "—"],
    ["Chest", t.chestIn ? `${t.chestIn}"` : "—"],
    ["Waist", t.waistIn ? `${t.waistIn}"` : "—"],
    ["Biceps", t.bicepsIn ? `${t.bicepsIn}"` : "—"],
    ["Experience", `${t.experienceYears} years`],
  ];

  const similar = gym && t.citySlug
    ? await db.trainerProfile.findMany({
        where: { citySlug: t.citySlug, id: { not: t.id }, onboardingComplete: true, isHidden: false, openToWork: true, ...(s.pricingEnabled ? { premiumUntil: { gt: new Date() } } : {}) },
        select: trainerCardSelect,
        take: 4,
        orderBy: { openToWork: "desc" },
      })
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      {gym && <Link href="/trainers" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft size={14} /> All trainers</Link>}
      {owner && (
        <p className="mb-6 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-800 ring-1 ring-sky-200">
          This is how gyms see your profile. <Link className="link" href="/trainer/profile">Edit profile</Link>
        </p>
      )}
      {!pub && (owner || admin) && (
        <p className="mb-6 rounded-xl bg-ember/10 px-4 py-3 text-sm text-orange-800 ring-1 ring-ember/30">
          This profile is not visible to gyms yet. {owner && s.pricingEnabled && !isPremium(t) && <Link className="link" href="/trainer/premium">Activate Premium</Link>}
        </p>
      )}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Gallery images={images} name={t.fullName} />
        </div>
        <div className="space-y-6">
          <div>
            {t.openToWork && <div className="mb-3"><OpenToWorkBadge /></div>}
            <h1 className="h-display flex flex-wrap items-center gap-2 text-4xl sm:text-5xl">
              {t.fullName}
              {t.isVerified && <BadgeCheck className="text-brand" size={30} aria-label="Verified trainer" />}
            </h1>
            {t.headline && <p className="mt-2 text-lg text-soft">{t.headline}</p>}
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="flex items-center gap-1"><MapPin size={14} /> {locationLine(t.area, t.city, t.state, t.country)}</span>
              {t.gender && <span>{GENDER_LABEL[t.gender]}</span>}
              {years && <span>{years} years old</span>}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-line bg-fg/[.03] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{k}</div>
                <div className="mt-0.5 text-sm font-bold">{v}</div>
              </div>
            ))}
          </div>

          {gym && (
            <div className="flex flex-wrap gap-2">
              {canMessage ? (
                <form action={startConversation}>
                  <input type="hidden" name="trainerId" value={t.id} />
                  <button className="btn-primary"><MessageSquare size={16} /> {convo ? "Open chat" : "Message trainer"}</button>
                </form>
              ) : (
                <Link href="/gym/jobs/new" className="btn-primary"><MessageSquare size={16} /> Post a job to message</Link>
              )}
              {hiredHere ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-work/10 px-4 py-2 text-sm font-bold text-work"><BadgeCheck size={16} /> Hired by you</span>
              ) : (
                <HireButton trainerId={t.id} name={t.fullName.split(" ")[0]} />
              )}
            </div>
          )}

          <div className="card space-y-4 p-5">
            {canSeeContact ? (
              <>
                <h2 className="font-bold">Contact {t.fullName.split(" ")[0]}</h2>
                <div className="flex flex-wrap gap-2">
                  {t.phone && <a className="btn-primary btn-sm" href={`tel:+91${t.phone}`}><Phone size={14} /> +91 {t.phone}</a>}
                  {t.whatsapp && <a className="btn-ghost btn-sm" href={`https://wa.me/91${t.whatsapp}`} target="_blank" rel="noopener"><MessageCircle size={14} /> WhatsApp</a>}
                  {t.contactEmail && <a className="btn-ghost btn-sm" href={`mailto:${t.contactEmail}`}><Mail size={14} /> {t.contactEmail}</a>}
                  {t.instagram && <a className="btn-ghost btn-sm" href={`https://instagram.com/${t.instagram}`} target="_blank" rel="noopener nofollow"><AtSign size={14} /> @{t.instagram}</a>}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Lock className="mt-0.5 text-brand" size={18} />
                  <div>
                    <h2 className="font-bold">Phone & email hidden</h2>
                    <p className="text-sm text-muted">
                      Post a job to unlock trainer contact details.
                    </p>
                  </div>
                </div>
                <Link href="/gym/jobs/new" className="btn-primary btn-sm">Post a job</Link>
              </div>
            )}
          </div>

          {t.bio && (
            <section>
              <h2 className="mb-2 font-bold">About</h2>
              <div className="prose-dark whitespace-pre-line text-sm">{t.bio}</div>
            </section>
          )}

          <section className="grid gap-5 sm:grid-cols-2">
            <Tags title="Specializations" items={t.specializations} lime />
            <Tags title="Certifications" items={t.certifications} />
            <Tags title="Languages" items={t.languages} />
            <div>
              <h2 className="mb-2 text-sm font-bold">Looking for</h2>
              <p className="text-sm text-soft">
                {t.preferredType ? EMPLOYMENT_LABEL[t.preferredType] : "Any"}
                {(t.expectedSalaryMin || t.expectedSalaryMax) && ` · ${salaryRange(t.expectedSalaryMin, t.expectedSalaryMax)}`}
              </p>
            </div>
          </section>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="h-display mb-5 text-2xl">More trainers in {t.city}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {similar.map((x) => <TrainerCard key={x.id} t={x} />)}
          </div>
        </section>
      )}

    </div>
  );
}

function Tags({ title, items, lime }: { title: string; items: string[]; lime?: boolean }) {
  if (!items.length) return null;
  return (
    <div>
      <h2 className="mb-2 text-sm font-bold">{title}</h2>
      <div className="flex flex-wrap gap-1.5">
        {items.map((i) => <span key={i} className={lime ? "chip-brand" : "chip"}>{i}</span>)}
      </div>
    </div>
  );
}
