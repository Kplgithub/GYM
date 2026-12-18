import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BadgeCheck, AtSign, Lock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { getAdmin, getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { gymCanSeeContacts, isPremium } from "@/lib/access";
import { Gallery } from "@/components/trainer/Gallery";
import { OpenToWorkBadge, TrainerCard } from "@/components/Cards";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { EMPLOYMENT_LABEL, GENDER_LABEL } from "@/lib/constants";
import { age, bmiLabel, cmToFeet, locationLine, salaryRange } from "@/lib/format";
import { imageUrl } from "@/lib/site";
import { trainerCardSelect } from "@/lib/search";

const getTrainer = cache((slug: string) =>
  db.trainerProfile.findUnique({ where: { slug }, include: { photos: { orderBy: { order: "asc" } }, user: { select: { isBlocked: true } } } })
);

async function isPublic(t: NonNullable<Awaited<ReturnType<typeof getTrainer>>>) {
  const s = await getSettings();
  return t.onboardingComplete && !t.isHidden && !t.user.isBlocked && (!s.pricingEnabled || isPremium(t));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await getTrainer((await params).slug);
  if (!t) return {};
  const pub = await isPublic(t);
  const where = locationLine(t.area, t.city);
  const title = `${t.fullName} — Gym Trainer in ${where || "India"}`;
  const description = `${t.fullName} is a ${t.experienceYears}+ year ${t.specializations.slice(0, 2).join(" & ") || "fitness"} trainer in ${locationLine(t.area, t.city, t.state)}. Height ${cmToFeet(t.heightCm)}, weight ${t.weightKg ?? "—"} kg, BMI ${t.bmi ?? "—"}.`;
  return {
    title,
    description,
    alternates: { canonical: `/trainers/${t.slug}` },
    robots: pub ? undefined : { index: false },
    openGraph: { title, description, type: "profile", images: t.profilePhoto ? [imageUrl(t.profilePhoto)!] : undefined },
  };
}

export default async function TrainerProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTrainer((await params).slug);
  if (!t) notFound();
  const [user, admin, s] = await Promise.all([getUser(), getAdmin(), getSettings()]);
  const owner = user?.trainer?.id === t.id;
  const gym = user?.role === "GYM" ? user.gym : null;
  const applied = gym ? await db.application.findFirst({ where: { trainerId: t.id, job: { gymId: gym.id } }, include: { job: true } }) : null;
  const pub = await isPublic(t);
  if (!pub && !owner && !admin && !applied) notFound();

  const canSeeContact =
    owner || !!admin || (gym ? (await gymCanSeeContacts(gym)) || (!!applied && (!s.pricingEnabled || applied.job.isPaid)) : false);

  const images = [t.profilePhoto, ...t.photos.map((p) => p.url)].filter(Boolean) as string[];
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

  const similar = t.citySlug
    ? await db.trainerProfile.findMany({
        where: { citySlug: t.citySlug, id: { not: t.id }, onboardingComplete: true, isHidden: false, ...(s.pricingEnabled ? { premiumUntil: { gt: new Date() } } : {}) },
        select: trainerCardSelect,
        take: 4,
        orderBy: { openToWork: "desc" },
      })
    : [];

  return (
    <div className="container-x py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Trainers", href: "/trainers" },
          ...(t.stateSlug && t.state ? [{ name: t.state, href: `/gym-trainers/${t.stateSlug}` }] : []),
          ...(t.citySlug && t.city ? [{ name: t.city, href: `/gym-trainers/${t.stateSlug}/${t.citySlug}` }] : []),
          { name: t.fullName, href: `/trainers/${t.slug}` },
        ]}
      />
      {!pub && (owner || admin) && (
        <p className="mb-6 rounded-xl bg-ember/10 px-4 py-3 text-sm text-orange-200 ring-1 ring-ember/30">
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
              {t.isVerified && <BadgeCheck className="text-lime" size={30} aria-label="Verified trainer" />}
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
              <div key={k} className="rounded-2xl border border-line bg-white/[.03] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{k}</div>
                <div className="mt-0.5 text-sm font-bold">{v}</div>
              </div>
            ))}
          </div>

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
                  <Lock className="mt-0.5 text-lime" size={18} />
                  <div>
                    <h2 className="font-bold">Phone & email hidden</h2>
                    <p className="text-sm text-muted">
                      {gym ? "Post a job to unlock trainer contact details." : "Gyms can see contact details after registering and posting a job."}
                    </p>
                  </div>
                </div>
                <Link href={gym ? "/gym/jobs/new" : "/signup?role=gym"} className="btn-primary btn-sm">{gym ? "Post a job" : "Hire this trainer"}</Link>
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

      {pub && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            mainEntity: {
              "@type": "Person",
              name: t.fullName,
              jobTitle: t.headline || "Gym Trainer",
              image: imageUrl(t.profilePhoto),
              height: t.heightCm ? { "@type": "QuantitativeValue", value: t.heightCm, unitCode: "CMT" } : undefined,
              weight: t.weightKg ? { "@type": "QuantitativeValue", value: t.weightKg, unitCode: "KGM" } : undefined,
              knowsAbout: t.specializations,
              knowsLanguage: t.languages,
              address: { "@type": "PostalAddress", addressLocality: t.city, addressRegion: t.state, addressCountry: "IN" },
            },
          }}
        />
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
        {items.map((i) => <span key={i} className={lime ? "chip-lime" : "chip"}>{i}</span>)}
      </div>
    </div>
  );
}
