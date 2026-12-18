import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { activeJobWhere, publicTrainerWhere } from "@/lib/access";
import { citiesInState, isPopular, placeName, resolveLocation } from "@/lib/locations";
import { areasInCity, jobCardInclude, trainerCardSelect } from "@/lib/search";
import { Breadcrumbs } from "../Breadcrumbs";
import { JobCard, TrainerCard } from "../Cards";
import { JsonLd } from "../JsonLd";
import { Empty } from "../Empty";
import { SITE_NAME } from "@/lib/site";

export type Kind = "jobs" | "trainers";
const BASE: Record<Kind, string> = { jobs: "/gym-trainer-jobs", trainers: "/gym-trainers" };

async function counts(kind: Kind, where: { stateSlug: string; citySlug?: string; areaSlug?: string }) {
  return kind === "jobs"
    ? db.job.count({ where: { ...activeJobWhere(), ...where } })
    : db.trainerProfile.count({ where: { ...(await publicTrainerWhere()), ...where } });
}

export async function locationMetadata(kind: Kind, segs: string[]): Promise<Metadata> {
  const l = await resolveLocation(segs);
  if (!l) return {};
  const place = placeName(l);
  const n = await counts(kind, { stateSlug: l.stateSlug, citySlug: l.citySlug, areaSlug: l.areaSlug });
  const path = `${BASE[kind]}/${segs.join("/")}`;
  const title =
    kind === "jobs"
      ? `Gym Trainer Jobs in ${place} — ${n > 0 ? `${n} Vacancies` : "Latest Openings"}`
      : `Gym Trainers in ${place} — Hire Personal Trainers${n > 0 ? ` (${n})` : ""}`;
  const description =
    kind === "jobs"
      ? `Find ${n > 0 ? n + " " : ""}gym trainer, personal trainer, yoga and zumba instructor jobs in ${place}. Apply directly to gyms near you on ${SITE_NAME}.`
      : `Hire ${n > 0 ? n + " " : ""}certified gym trainers and personal trainers in ${place}. Compare physique, BMI, experience and specializations.`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: n === 0 && !isPopular(l) ? { index: false, follow: true } : undefined,
    openGraph: { title, description },
  };
}

export async function LocationLanding({ kind, segs }: { kind: Kind; segs: string[] }) {
  const l = await resolveLocation(segs);
  if (!l) notFound();
  const place = placeName(l);
  const where = { stateSlug: l.stateSlug, ...(l.citySlug ? { citySlug: l.citySlug } : {}), ...(l.areaSlug ? { areaSlug: l.areaSlug } : {}) };
  const other: Kind = kind === "jobs" ? "trainers" : "jobs";

  const [jobs, trainers, total, children] = await Promise.all([
    kind === "jobs" ? db.job.findMany({ where: { ...activeJobWhere(), ...where }, include: jobCardInclude, orderBy: { publishedAt: "desc" }, take: 30 }) : [],
    kind === "trainers"
      ? db.trainerProfile.findMany({ where: { ...(await publicTrainerWhere()), ...where }, select: trainerCardSelect, orderBy: [{ openToWork: "desc" }, { isVerified: "desc" }, { updatedAt: "desc" }], take: 32 })
      : [],
    counts(kind, where),
    l.area ? Promise.resolve([]) : l.citySlug ? areasInCity(kind, l.stateSlug, l.citySlug).then((a) => a.map((x) => ({ slug: x.slug, name: x.name }))) : citiesInState(l.stateSlug, l.state),
  ]);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: kind === "jobs" ? "Gym jobs" : "Gym trainers", href: kind === "jobs" ? "/jobs" : "/trainers" },
    { name: l.state, href: `${BASE[kind]}/${l.stateSlug}` },
    ...(l.city ? [{ name: l.city, href: `${BASE[kind]}/${l.stateSlug}/${l.citySlug}` }] : []),
    ...(l.area ? [{ name: l.area, href: `${BASE[kind]}/${l.stateSlug}/${l.citySlug}/${l.areaSlug}` }] : []),
  ];
  const childBase = `${BASE[kind]}/${l.stateSlug}${l.citySlug ? `/${l.citySlug}` : ""}`;
  const h1 = kind === "jobs" ? `Gym trainer jobs in ${place}` : `Gym trainers in ${place}`;

  const faqs =
    kind === "jobs"
      ? [
          [`How many gym trainer jobs are open in ${place}?`, `There ${total === 1 ? "is" : "are"} currently ${total} active gym trainer vacanc${total === 1 ? "y" : "ies"} in ${place} on ${SITE_NAME}. New jobs are added daily by local gyms.`],
          [`What is the salary of a gym trainer in ${l.city ?? l.state}?`, `Gym trainer salaries in ${l.city ?? l.state} typically range from ₹15,000 to ₹45,000 per month depending on experience and certifications, plus personal training incentives.`],
          [`How do I apply for a gym trainer job in ${place}?`, `Create a free trainer profile with your physique photos, height, weight and location, then apply to any gym in one tap. The gym sees your full profile and contacts you directly.`],
        ]
      : [
          [`How do I hire a gym trainer in ${place}?`, `Register your gym on ${SITE_NAME}, browse trainers in ${place} or post a vacancy. You'll see every trainer's physique, BMI, experience and contact details.`],
          [`How many trainers are available in ${place}?`, `${total} trainer${total === 1 ? " is" : "s are"} listed in ${place} right now, many with the Open to work badge.`],
          [`Are trainers on ${SITE_NAME} certified?`, `Trainers list their certifications such as ACE, ACSM, K11, ISSA and REPs. Verified trainers carry a green badge.`],
        ];

  return (
    <div className="container-x py-8">
      <Breadcrumbs items={crumbs} />
      <header className="mb-8 max-w-3xl">
        <h1 className="h-display text-3xl sm:text-5xl">{h1}</h1>
        <p className="mt-3 text-muted">
          {kind === "jobs"
            ? `${total} open vacanc${total === 1 ? "y" : "ies"} for personal trainers, floor trainers, yoga, zumba and CrossFit coaches at gyms in ${place}. Apply directly and get a call from the gym.`
            : `${total} gym trainer${total === 1 ? "" : "s"} in ${place} with real physique photos, height, weight, BMI and experience. Hire the right trainer for your gym in days, not weeks.`}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={kind === "jobs" ? "/signup?role=trainer" : "/signup?role=gym"} className="btn-primary btn-sm">
            {kind === "jobs" ? "Create trainer profile" : "Post a vacancy"}
          </Link>
          <Link href={`${BASE[other]}/${segs.join("/")}`} className="btn-ghost btn-sm">
            {kind === "jobs" ? `Trainers in ${place}` : `Jobs in ${place}`} <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {kind === "jobs" ? (
        jobs.length ? <div className="grid gap-3 lg:grid-cols-2">{jobs.map((j) => <JobCard key={j.id} j={j} />)}</div> : <Empty title={`No open jobs in ${place} yet`} text="Create your profile now. Gyms in your area will find you as soon as they start hiring." href="/signup?role=trainer" cta="Join as trainer" />
      ) : trainers.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{trainers.map((t, i) => <TrainerCard key={t.id} t={t} priority={i < 4} />)}</div>
      ) : (
        <Empty title={`No trainers listed in ${place} yet`} text="Post your vacancy and trainers nearby will apply." href="/signup?role=gym" cta="Register your gym" />
      )}

      {children.length > 0 && (
        <section className="mt-14">
          <h2 className="h-display mb-4 text-2xl">{l.citySlug ? `Areas in ${l.city}` : `Cities in ${l.state}`}</h2>
          <div className="flex flex-wrap gap-2">
            {children.map((c) => (
              <Link key={c.slug} href={`${childBase}/${c.slug}`} className="chip hover:border-lime/60 hover:text-white">
                {kind === "jobs" ? "Jobs" : "Trainers"} in {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-14 max-w-3xl">
        <h2 className="h-display mb-4 text-2xl">FAQs</h2>
        <div className="space-y-2">
          {faqs.map(([q, a]) => (
            <details key={q} className="card group p-4">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">{q}</summary>
              <p className="mt-2 text-sm text-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
    </div>
  );
}
