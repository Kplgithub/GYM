import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, Camera, Dumbbell, MapPin, Search, Send, ShieldCheck, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { activeJobWhere, publicTrainerWhere } from "@/lib/access";
import { jobCardInclude, trainerCardSelect } from "@/lib/search";
import { POPULAR_CITIES } from "@/lib/india";
import { slugify } from "@/lib/slug";
import { HeroSearch } from "@/components/HeroSearch";
import { JobCard, OpenToWorkBadge, TrainerCard } from "@/components/Cards";
import { PricingCards } from "@/components/PricingCards";
import { JsonLd } from "@/components/JsonLd";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `${SITE_NAME} — Gym Trainer Jobs & Hire Personal Trainers in India`,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const FAQ = [
  ["Is it free for trainers to join?", "Yes. Creating your trainer profile with photos, body stats and location is completely free."],
  ["How do gyms contact trainers?", "When a trainer applies to a gym's job post, the gym sees the trainer's full profile including phone number, WhatsApp and email."],
  ["What does Open to work mean?", "Trainers who are currently looking for a job switch on the Open to work badge so gyms know they're available right now."],
  ["Which cities are covered?", "Every state and city in India. Trainers and gyms add their exact area so local hiring is fast."],
];

export default async function Home() {
  const [s, trainers, jobs, trainerCount, gymCount, jobCount] = await Promise.all([
    getSettings(),
    db.trainerProfile.findMany({ where: { ...(await publicTrainerWhere()), openToWork: true }, select: trainerCardSelect, orderBy: [{ isVerified: "desc" }, { updatedAt: "desc" }], take: 8 }),
    db.job.findMany({ where: activeJobWhere(), include: jobCardInclude, orderBy: { publishedAt: "desc" }, take: 6 }),
    db.trainerProfile.count({ where: { onboardingComplete: true } }),
    db.gymProfile.count({ where: { onboardingComplete: true } }),
    db.job.count({ where: activeJobWhere() }),
  ]);
  const hero = trainers.filter((t) => t.profilePhoto).slice(0, 3);

  return (
    <>
      <section className="grain relative overflow-hidden">
        <div className="container-x grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
          <div>
            <span className="chip-lime mb-5"><Dumbbell size={12} /> India&apos;s gym hiring network</span>
            <h1 className="h-display text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">
              Where gyms hire <span className="text-lime">trainers.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-soft sm:text-lg">
              No more asking around for referrals. Trainers show their physique, stats and area. Gyms post vacancies and hire in days.
            </p>
            <div className="mt-8"><HeroSearch /></div>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              {[[trainerCount, "trainers"], [gymCount, "gyms"], [jobCount, "open jobs"]].map(([n, l]) => (
                <div key={String(l)}><span className="h-display text-2xl text-white">{Number(n).toLocaleString("en-IN")}</span> <span className="text-muted">{l}</span></div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto hidden h-[480px] w-full max-w-md sm:block" aria-hidden>
            {hero.length >= 2 ? (
              hero.map((t, i) => (
                <div key={t.id} className={`absolute w-60 ${["left-0 top-6 -rotate-6", "right-0 top-0 rotate-6", "left-1/2 top-28 -translate-x-1/2"][i]}`}>
                  <TrainerCard t={t} priority />
                </div>
              ))
            ) : (
              <MockCards />
            )}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-coal/60">
        <div className="container-x flex gap-2 overflow-x-auto py-4">
          {POPULAR_CITIES.map((c) => (
            <Link key={c.city} href={`/gym-trainer-jobs/${slugify(c.state)}/${slugify(c.city)}`} className="chip shrink-0 hover:border-lime/50 hover:text-white">
              <MapPin size={12} /> {c.city}
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <h2 className="h-display text-center text-3xl sm:text-5xl">Built for both sides of the gym floor</h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <HowCard
            icon={<Dumbbell />}
            title="For trainers"
            steps={[
              [Camera, "Onboard free", "Add physique photos, height, weight, BMI, skills and your area."],
              [BadgeCheck, "Turn on Open to work", "Your profile shows a green badge so gyms know you're available."],
              [Send, "Apply in one tap", "Apply to gyms near you. They see your full profile and call you."],
            ]}
            href="/signup?role=trainer"
            cta="Create trainer profile"
          />
          <HowCard
            icon={<Building2 />}
            title="For gyms"
            steps={[
              [ShieldCheck, "Register your gym", "Add your gym, location and facilities in two minutes."],
              [Search, "Search local trainers", "Filter by area, city, specialization, gender and experience."],
              [Users, "Post a vacancy", "Get applicants with physique, stats, phone and email. Hire fast."],
            ]}
            href="/signup?role=gym"
            cta="Register your gym"
            accent
          />
        </div>
      </section>

      {trainers.length > 0 && (
        <section className="container-x pb-20">
          <SectionHead title="Trainers open to work" href="/trainers?open=1" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {trainers.map((t) => <TrainerCard key={t.id} t={t} />)}
          </div>
        </section>
      )}

      {jobs.length > 0 && (
        <section className="container-x pb-20">
          <SectionHead title="Latest gym jobs" href="/jobs" />
          <div className="grid gap-3 lg:grid-cols-2">{jobs.map((j) => <JobCard key={j.id} j={j} />)}</div>
        </section>
      )}

      <section id="pricing" className="container-x pb-20">
        <h2 className="h-display mb-3 text-center text-3xl sm:text-5xl">{s.pricingEnabled ? "Simple pricing" : "Free during launch"}</h2>
        <p className="mb-10 text-center text-muted">Onboarding is always free for trainers and gyms.</p>
        <PricingCards s={s} />
      </section>

      <section className="container-x max-w-3xl pb-20">
        <h2 className="h-display mb-6 text-center text-3xl">Questions</h2>
        <div className="space-y-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card p-5">
              <summary className="cursor-pointer list-none font-semibold">{q}</summary>
              <p className="mt-2 text-sm text-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="container-x">
        <div className="relative overflow-hidden rounded-3xl bg-lime px-6 py-14 text-center text-black sm:px-12">
          <h2 className="h-display text-3xl sm:text-5xl">Your next gym is one tap away.</h2>
          <p className="mx-auto mt-3 max-w-lg text-black/70">Join thousands of fitness professionals building their careers.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/signup?role=trainer" className="btn bg-black text-white hover:bg-zinc-800">I&apos;m a trainer <ArrowRight size={16} /></Link>
            <Link href="/signup?role=gym" className="btn border border-black/20 hover:bg-black/5">I&apos;m hiring</Link>
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
          { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL, potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/jobs?q={search_term_string}`, "query-input": "required name=search_term_string" } },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        ]}
      />
    </>
  );
}

function SectionHead({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="h-display text-2xl sm:text-4xl">{title}</h2>
      <Link href={href} className="link flex shrink-0 items-center gap-1 text-sm">View all <ArrowRight size={14} /></Link>
    </div>
  );
}

function HowCard({ icon, title, steps, href, cta, accent }: { icon: React.ReactNode; title: string; steps: [typeof Camera, string, string][]; href: string; cta: string; accent?: boolean }) {
  return (
    <div className={`card relative overflow-hidden p-7 sm:p-9 ${accent ? "border-lime/30" : ""}`}>
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime text-black">{icon}</span>
        <h3 className="h-display text-2xl">{title}</h3>
      </div>
      <ol className="space-y-5">
        {steps.map(([Icon, t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-sm font-bold text-lime">{i + 1}</span>
            <div>
              <p className="flex items-center gap-2 font-semibold"><Icon size={16} className="text-muted" /> {t}</p>
              <p className="text-sm text-muted">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={href} className={`${accent ? "btn-primary" : "btn-ghost"} mt-8`}>{cta} <ArrowRight size={16} /></Link>
    </div>
  );
}

function MockCards() {
  const people = [
    { n: "Rahul S.", c: "Andheri, Mumbai", s: ["5y", `5'11"`, "23.4"], g: "from-zinc-700 to-zinc-900", pos: "left-0 top-6 -rotate-6" },
    { n: "Priya K.", c: "Koramangala, Bengaluru", s: ["3y", `5'5"`, "21.0"], g: "from-zinc-600 to-zinc-800", pos: "right-0 top-0 rotate-6" },
    { n: "Aman V.", c: "Sector 29, Gurugram", s: ["7y", `6'0"`, "24.8"], g: "from-zinc-700 to-black", pos: "left-1/2 top-28 -translate-x-1/2" },
  ];
  return (
    <>
      {people.map((p) => (
        <div key={p.n} className={`card absolute w-60 overflow-hidden ${p.pos}`}>
          <div className={`relative aspect-[4/5] bg-gradient-to-br ${p.g}`}>
            <Dumbbell className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 text-white/10" />
            <div className="absolute left-3 top-3"><OpenToWorkBadge small /></div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black p-4">
              <p className="font-bold">{p.n}</p>
              <p className="text-xs text-soft">{p.c}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 p-3 text-center">
            {["Exp", "Height", "BMI"].map((l, i) => (
              <div key={l} className="rounded-xl bg-white/[.04] py-2"><div className="text-sm font-bold">{p.s[i]}</div><div className="text-[10px] uppercase text-muted">{l}</div></div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
