import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BadgeCheck, Briefcase, CalendarClock, Clock, IndianRupee, MapPin, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { activeJobWhere, isPremium } from "@/lib/access";
import { jobCardInclude } from "@/lib/search";
import { ApplyForm } from "@/components/ApplyForm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JobCard } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { APPLICATION_STATUS_LABEL, EMPLOYMENT_LABEL, GENDER_LABEL } from "@/lib/constants";
import { locationLine, salaryRange, timeAgo } from "@/lib/format";
import { imageUrl, SITE_URL } from "@/lib/site";

const getJob = cache((slug: string) => db.job.findUnique({ where: { slug }, include: { gym: { include: { user: { select: { isBlocked: true } } } } } }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const j = await getJob((await params).slug);
  if (!j) return {};
  const where = locationLine(j.area, j.city);
  const title = `${j.title} at ${j.gym.name}, ${where}`;
  const description = `${j.gym.name} is hiring a ${j.roleType} in ${locationLine(j.area, j.city, j.state)}. ${salaryRange(j.salaryMin, j.salaryMax)}. ${EMPLOYMENT_LABEL[j.employmentType]}. Apply now.`;
  return {
    title,
    description,
    alternates: { canonical: `/jobs/${j.slug}` },
    robots: j.status === "ACTIVE" ? undefined : { index: false },
    openGraph: { title, description, images: j.gym.coverPhoto ? [imageUrl(j.gym.coverPhoto)!] : undefined },
  };
}

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const j = await getJob((await params).slug);
  if (!j || j.gym.user.isBlocked) notFound();
  const user = await getUser();
  const isOwner = user?.gym?.id === j.gymId;
  if (j.status === "PENDING_PAYMENT" && !isOwner) notFound();
  const s = await getSettings();
  const trainer = user?.trainer;
  const application = trainer ? await db.application.findUnique({ where: { jobId_trainerId: { jobId: j.id, trainerId: trainer.id } } }) : null;
  const open = j.status === "ACTIVE" && (!j.expiresAt || j.expiresAt > new Date());

  const more = await db.job.findMany({
    where: { ...activeJobWhere(), citySlug: j.citySlug, id: { not: j.id } },
    include: jobCardInclude,
    take: 4,
    orderBy: { publishedAt: "desc" },
  });

  const facts: [typeof Clock, string, string][] = [
    [IndianRupee, "Salary", salaryRange(j.salaryMin, j.salaryMax)],
    [Briefcase, "Job type", EMPLOYMENT_LABEL[j.employmentType]],
    [Clock, "Experience", j.experienceMin ? `${j.experienceMin}+ years` : "Freshers welcome"],
    [Users, "Openings", String(j.openings)],
    ...(j.shiftTiming ? [[CalendarClock, "Shift", j.shiftTiming] as [typeof Clock, string, string]] : []),
    ...(j.genderPref ? [[Users, "Preferred", GENDER_LABEL[j.genderPref]] as [typeof Clock, string, string]] : []),
  ];

  let applyBox: React.ReactNode;
  if (!open) applyBox = <p className="text-sm text-muted">This job is no longer accepting applications.</p>;
  else if (application) applyBox = <p className="rounded-xl bg-brand/10 p-3 text-sm text-brand ring-1 ring-brand/30">You applied {timeAgo(application.createdAt)} · status: <b>{APPLICATION_STATUS_LABEL[application.status]}</b></p>;
  else if (!user) applyBox = (
    <div className="space-y-2">
      <Link href={`/signup?role=trainer`} className="btn-primary w-full">Sign up free to apply</Link>
      <Link href={`/login?next=/jobs/${j.slug}`} className="btn-ghost w-full">I already have an account</Link>
    </div>
  );
  else if (user.role !== "TRAINER") applyBox = <p className="text-sm text-muted">Log in with a trainer account to apply.</p>;
  else if (!trainer?.onboardingComplete) applyBox = <Link href="/trainer/onboarding" className="btn-primary w-full">Complete your profile to apply</Link>;
  else if (s.pricingEnabled && !isPremium(trainer)) applyBox = (
    <div className="space-y-2 text-center">
      <Link href={`/trainer/premium?reason=apply&job=${j.slug}`} className="btn-primary w-full">Go Premium (₹{s.trainerPremiumPrice}/mo) to apply</Link>
      <p className="text-xs text-muted">Apply to unlimited jobs and get listed in gym searches.</p>
    </div>
  );
  else applyBox = <ApplyForm jobId={j.id} />;

  return (
    <div className="container-x py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Jobs", href: "/jobs" },
          { name: j.state, href: `/gym-trainer-jobs/${j.stateSlug}` },
          { name: j.city, href: `/gym-trainer-jobs/${j.stateSlug}/${j.citySlug}` },
          { name: j.title, href: `/jobs/${j.slug}` },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <article className="space-y-6">
          <div className="card overflow-hidden">
            {j.gym.coverPhoto && <Photo src={j.gym.coverPhoto} alt={j.gym.name} className="aspect-[3/1] w-full" priority sizes="(max-width: 1024px) 100vw, 800px" />}
            <div className="flex gap-4 p-5 sm:p-6">
              <Photo src={j.gym.logo} alt={j.gym.name} className="h-16 w-16 shrink-0 rounded-2xl" sizes="64px" />
              <div>
                <h1 className="h-display text-2xl sm:text-4xl">{j.title}</h1>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                  {user ? (
                    <Link href={`/gyms/${j.gym.slug}`} className="flex items-center gap-1 font-semibold text-soft hover:text-brand">
                      {j.gym.name} {j.gym.isVerified && <BadgeCheck size={14} className="text-brand" />}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1 font-semibold text-soft">{j.gym.name} {j.gym.isVerified && <BadgeCheck size={14} className="text-brand" />}</span>
                  )}
                  <span className="flex items-center gap-1"><MapPin size={14} /> {locationLine(j.area, j.city, j.state)}</span>
                  <span>Posted {timeAgo(j.publishedAt ?? j.createdAt)}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {facts.map(([Icon, k, v]) => (
              <div key={k} className="rounded-2xl border border-line bg-fg/[.03] p-3">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted"><Icon size={12} /> {k}</div>
                <div className="mt-0.5 text-sm font-bold">{v}</div>
              </div>
            ))}
          </div>
          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 text-lg font-bold">Job description</h2>
            <div className="whitespace-pre-line text-sm leading-relaxed text-soft">{j.description}</div>
            {j.requirements.length > 0 && (
              <>
                <h3 className="mb-2 mt-6 font-bold">Requirements</h3>
                <ul className="list-inside list-disc space-y-1 text-sm text-soft">{j.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
              </>
            )}
            {j.benefits.length > 0 && (
              <>
                <h3 className="mb-2 mt-6 font-bold">Benefits</h3>
                <ul className="list-inside list-disc space-y-1 text-sm text-soft">{j.benefits.map((r) => <li key={r}>{r}</li>)}</ul>
              </>
            )}
          </section>
          {j.gym.description && (
            <section className="card p-5 sm:p-6">
              <h2 className="mb-2 text-lg font-bold">About {j.gym.name}</h2>
              <p className="whitespace-pre-line text-sm text-soft">{j.gym.description}</p>
              {j.gym.facilities.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{j.gym.facilities.map((f) => <span key={f} className="chip">{f}</span>)}</div>}
            </section>
          )}
        </article>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-4 p-5">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">Salary</div>
              <div className="h-display text-2xl text-brand">{salaryRange(j.salaryMin, j.salaryMax)}</div>
            </div>
            {isOwner ? <Link href={`/gym/jobs/${j.id}`} className="btn-primary w-full">Manage applicants</Link> : applyBox}
          </div>
        </aside>
      </div>

      {more.length > 0 && (
        <section className="mt-16">
          <h2 className="h-display mb-5 text-2xl">More gym jobs in {j.city}</h2>
          <div className="grid gap-3 lg:grid-cols-2">{more.map((m) => <JobCard key={m.id} j={m} />)}</div>
        </section>
      )}

      {open && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "JobPosting",
            title: j.title,
            description: `<p>${j.description.replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>`,
            datePosted: (j.publishedAt ?? j.createdAt).toISOString(),
            validThrough: j.expiresAt?.toISOString(),
            employmentType: j.employmentType === "FREELANCE" ? "CONTRACTOR" : j.employmentType,
            hiringOrganization: { "@type": "Organization", name: j.gym.name, sameAs: j.gym.website || SITE_URL, logo: imageUrl(j.gym.logo) },
            jobLocation: {
              "@type": "Place",
              address: { "@type": "PostalAddress", streetAddress: j.gym.address ?? undefined, addressLocality: j.area ? `${j.area}, ${j.city}` : j.city, addressRegion: j.state, postalCode: j.gym.pincode ?? undefined, addressCountry: "IN" },
            },
            baseSalary: j.salaryMin || j.salaryMax ? {
              "@type": "MonetaryAmount",
              currency: "INR",
              value: { "@type": "QuantitativeValue", minValue: j.salaryMin ?? j.salaryMax, maxValue: j.salaryMax ?? j.salaryMin, unitText: "MONTH" },
            } : undefined,
            experienceRequirements: j.experienceMin ? { "@type": "OccupationalExperienceRequirements", monthsOfExperience: j.experienceMin * 12 } : undefined,
            totalJobOpenings: j.openings,
            directApply: true,
          }}
        />
      )}
    </div>
  );
}
