import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity, ArrowRight, BadgeCheck, Bike, Building2, Camera, Dumbbell, Flame, HeartPulse, IndianRupee, Lock, MapPin, Medal,
  MessagesSquare, Navigation, Search, Send, ShieldCheck, Sparkles, Timer, Trophy, Users, Zap,
} from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { activeJobWhere } from "@/lib/access";
import { jobCardInclude } from "@/lib/search";
import { POPULAR_CITIES } from "@/lib/india";
import { slugify } from "@/lib/slug";
import { HeroSearch } from "@/components/HeroSearch";
import { JobCard, OpenToWorkBadge } from "@/components/Cards";
import { PricingCards } from "@/components/PricingCards";
import { JsonLd } from "@/components/JsonLd";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `${SITE_NAME} — Gym Trainer Jobs & Hire Personal Trainers in India`,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const ROLES: [string, typeof Dumbbell][] = [
  ["Personal Trainer", Dumbbell],
  ["Floor Trainer", Activity],
  ["Group Class Instructor", Users],
  ["Yoga Instructor", HeartPulse],
  ["Zumba Instructor", Flame],
  ["CrossFit Coach", Zap],
  ["Strength & Conditioning Coach", Trophy],
  ["Nutritionist", Bike],
];

const FEATURES: [typeof Dumbbell, string, string][] = [
  [Camera, "Physique-first profiles", "Real photos, height, weight, BMI and body fat. Gyms see exactly who they're hiring."],
  [MapPin, "Hyper-local search", "Area, city and state on every profile and job. Hire someone who lives 10 minutes away."],
  [BadgeCheck, "Open to work badge", "Trainers flag when they're available, so gyms only call people who are looking."],
  [Timer, "Hire in days", "Post a vacancy, get applicants the same day, shortlist and hire from one screen."],
  [Lock, "Private contact details", "Phone and email are shown only to gyms the trainer applies to or that unlock profiles."],
  [IndianRupee, "Simple ₹ pricing", "No commissions or hidden fees. Onboarding is always free for everyone."],
];

const SALARY: [string, string, string][] = [
  ["Floor Trainer", "₹12,000 – ₹22,000", "0–2 yrs"],
  ["Personal Trainer", "₹18,000 – ₹40,000 + PT incentives", "1–5 yrs"],
  ["Head / Senior Trainer", "₹35,000 – ₹70,000", "5+ yrs"],
  ["Yoga Instructor", "₹15,000 – ₹35,000", "1–4 yrs"],
  ["Zumba / Group Instructor", "₹15,000 – ₹30,000", "1–3 yrs"],
  ["Fitness Manager", "₹40,000 – ₹90,000", "6+ yrs"],
];

const CERTS: [string, string][] = [
  ["ACE", "American Council on Exercise"],
  ["ACSM", "American College of Sports Medicine"],
  ["NASM", "National Academy of Sports Medicine"],
  ["ISSA", "International Sports Sciences Assoc."],
  ["K11", "K11 Academy of Fitness Sciences"],
  ["REPs India", "Register of Exercise Professionals"],
  ["INFS", "Institute of Nutrition & Fitness Sciences"],
  ["RYT-200", "Yoga Alliance registered teacher"],
];

const FAQ = [
  ["Is it free for trainers to join?", "Yes. Creating your trainer profile with photos, body stats and location is completely free."],
  ["How do gyms contact trainers?", "Gyms log in and message trainers who are open to work directly. When a trainer applies to a job, the gym also sees the full profile with phone, WhatsApp and email."],
  ["What does Open to work mean?", "Trainers who are currently looking for a job switch on the Open to work badge so gyms know they're available right now."],
  ["Which cities are covered?", "Every state and city in India. Trainers and gyms add their exact area so local hiring is fast."],
  ["Are trainer and gym profiles public?", "No. Profiles are private. Only logged-in gyms see trainers who are open to work, and only logged-in trainers see gyms and their jobs."],
  ["What happens when I get hired?", "When a gym marks you as hired, your profile leaves Open to work and your current plan ends. To look for a job again, turn Open to work back on with a new plan."],
  ["Is my phone number public?", "No. Your phone and email are never shown on the website. Only logged-in gyms you apply to, or gyms that can message you, see them."],
];

export default async function Home() {
  const [s, jobs] = await Promise.all([
    getSettings(),
    db.job.findMany({ where: activeJobWhere(), include: jobCardInclude, orderBy: { publishedAt: "desc" }, take: 6 }),
  ]);

  return (
    <>
      {/* 1. Hero */}
      <section className="grain relative overflow-hidden">
        <div className="container-x grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <span className="chip-brand mb-5"><Sparkles size={12} /> India&apos;s gym hiring network</span>
            <h1 className="h-display text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">
              Where gyms hire <span className="relative whitespace-nowrap text-brand">trainers.<svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none" aria-hidden><path d="M2 9c50-6 140-8 196-3" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity=".35" /></svg></span>
            </h1>
            <p className="mt-6 max-w-lg text-base text-soft sm:text-lg">
              No more asking around for referrals. Trainers show their physique, stats and area. Gyms post vacancies and hire in days.
            </p>
            <div className="mt-8"><HeroSearch /></div>
            <p className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted">
              Popular:
              {["Personal Trainer", "Yoga Instructor", "Zumba Instructor"].map((r) => (
                <Link key={r} href={`/jobs?role=${encodeURIComponent(r)}`} className="chip hover:border-brand/50">{r}</Link>
              ))}
            </p>
          </div>
          <div className="relative mx-auto hidden h-[500px] w-full max-w-lg sm:block" aria-hidden>
            <div className="dots absolute inset-6 rounded-[2.5rem] bg-navy" />
            <div className="absolute -right-4 top-10 h-40 w-40 rounded-full bg-brand/30 blur-3xl" />
            <MockCards />
            <div className="card absolute -left-2 bottom-6 flex items-center gap-3 px-4 py-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-work/10 text-work"><BadgeCheck size={18} /></span>
              <div className="text-xs"><b className="block text-sm text-fg">Phone stays private</b><span className="text-muted">Shared only with gyms</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="border-y border-line bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {([
            [Sparkles, "Free onboarding", "For trainers and gyms"],
            [BadgeCheck, "Verified profiles", "Real photos & stats"],
            [MapPin, "Area-wise hiring", "Every city in India"],
            [Lock, "Private contacts", "Shared only with gyms"],
          ] as [typeof Dumbbell, string, string][]).map(([I, t, d]) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand"><I size={20} /></span>
              <div>
                <div className="font-bold leading-tight">{t}</div>
                <div className="text-xs text-muted sm:text-sm">{d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Browse by role */}
      <section className="container-x py-20">
        <Head eyebrow="Browse by role" title="Every kind of fitness job" sub="From floor trainers to fitness managers, find roles that match your skills." />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {ROLES.map(([r, Icon]) => (
            <Link key={r} href={`/jobs?role=${encodeURIComponent(r)}`} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-brand/40 sm:p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50 text-fg transition group-hover:bg-brand group-hover:text-white"><Icon size={20} /></span>
              <span className="text-sm font-semibold leading-tight">{r}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. How it works */}
      <section id="how-it-works" className="scroll-mt-20 bg-white py-20">
        <div className="container-x">
          <Head eyebrow="How it works" title="Built for both sides of the gym floor" center />
          <div className="grid gap-6 lg:grid-cols-2">
            <HowCard icon={<Dumbbell />} image="/images/site/coaching.webp" title="For trainers" href="/signup?role=trainer" cta="Create trainer profile" steps={[
              [Camera, "Onboard free", "Add physique photos, height, weight, BMI, skills and your area."],
              [BadgeCheck, "Turn on Open to work", "Your profile gets a green badge so gyms know you're available."],
              [Send, "Apply in one tap", "Apply to gyms near you. They see your full profile and call you."],
            ]} />
            <HowCard icon={<Building2 />} image="/images/gyms/gym-3.webp" title="For gyms" href="/signup?role=gym" cta="Register your gym" dark steps={[
              [ShieldCheck, "Register your gym", "Add your gym, location and facilities in two minutes."],
              [Search, "Search local trainers", "Filter by area, city, specialization, gender and experience."],
              [Users, "Post a vacancy", "Get applicants with physique, stats, phone and email. Hire fast."],
            ]} />
          </div>
        </div>
      </section>

      {/* 5. Why us */}
      <section className="container-x py-20">
        <Head eyebrow={`Why ${SITE_NAME}`} title="Made only for the fitness industry" sub="Generic job portals don't show a trainer's physique or area. We do." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([Icon, t, d]) => (
            <div key={t} className="card p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand"><Icon size={20} /></span>
              <h3 className="mt-4 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Inside the app */}
      <section className="container-x pb-20">
        <Head eyebrow="After you log in" title="Everything happens inside your private portal" sub="Profiles are never public. Trainers and gyms see each other only after logging in." />
        <div className="grid gap-4 md:grid-cols-3">
          {([
            ["/images/site/coaching.webp", Navigation, "Jobs near you first", "Trainers allow location and see the nearest gym jobs on top, plus a separate tab with every gym."],
            ["/images/trainers/physique-m-2.webp", MessagesSquare, "Gyms message trainers directly", "Gyms see only trainers who are open to work, open their full profile and start a chat in one tap."],
            ["/images/site/gym-owners.webp", BadgeCheck, "Mark hired, done", "When a gym marks a trainer as hired, the profile leaves Open to work automatically."],
          ] as [string, typeof Dumbbell, string, string][]).map(([img, I, t, d]) => (
            <div key={t} className="card group overflow-hidden">
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                <Image src={img} alt="" fill unoptimized sizes="(max-width: 768px) 100vw, 400px" className="object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <span className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-xl bg-white text-brand shadow"><I size={18} /></span>
              </div>
              <div className="p-5">
                <h3 className="font-bold">{t}</h3>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/signup?role=trainer" className="btn-primary">Join as trainer <ArrowRight size={16} /></Link>
          <Link href="/signup?role=gym" className="btn-ghost">Register your gym</Link>
        </div>
      </section>

      {/* 7. Profile showcase */}
      <section className="bg-navy py-20 text-white">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Trainer profiles</p>
            <h2 className="h-display mt-3 text-3xl !text-white sm:text-5xl">A profile that does the talking</h2>
            <p className="mt-4 max-w-md text-slate-300">Gyms hire trainers who walk the talk. Your profile puts your physique, stats and certifications front and centre.</p>
            <ul className="mt-8 space-y-3 text-sm text-slate-200">
              {["Up to 8 physique photos, auto-compressed for fast loading", "Height, weight, BMI, body fat & measurements", "Specializations, certifications and languages", "Expected salary and the job type you want"].map((x) => (
                <li key={x} className="flex gap-3"><Medal size={18} className="shrink-0 text-brand" /> {x}</li>
              ))}
            </ul>
            <Link href="/signup?role=trainer" className="btn-primary mt-8">Build my profile <ArrowRight size={16} /></Link>
          </div>
          <div className="rounded-3xl bg-white p-5 text-fg shadow-2xl sm:p-6">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-200"><Image src="/images/trainers/rahul.webp" alt="Trainer profile photo" fill unoptimized sizes="80px" className="object-cover" /></div>
              <div>
                <OpenToWorkBadge small />
                <p className="mt-1 flex items-center gap-1 text-lg font-bold">Rahul Sharma <BadgeCheck size={16} className="text-sky-500" /></p>
                <p className="text-xs text-muted">Andheri West, Mumbai · 6 yrs exp</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-4 gap-2 text-center">
              {[["5'11\"", "Height"], ["78 kg", "Weight"], ["24.0", "BMI"], ["12%", "Body fat"]].map(([v, l]) => (
                <div key={l} className="rounded-xl bg-slate-50 py-3"><div className="text-sm font-bold">{v}</div><div className="text-[10px] uppercase tracking-wider text-muted">{l}</div></div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Strength & Conditioning", "Weight Loss", "ACE", "K11"].map((c) => <span key={c} className="chip">{c}</span>)}
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {["physique-m-1", "physique-m-2", "physique-m-3"].map((f) => (
                <div key={f} className="relative aspect-[3/4] overflow-hidden rounded-xl bg-slate-200"><Image src={`/images/trainers/${f}.webp`} alt="Physique photo" fill unoptimized sizes="160px" className="object-cover" /></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Latest jobs */}
      <section className="container-x py-20">
        <Head eyebrow="Fresh vacancies" title="Latest gym jobs" link={{ href: "/jobs", label: "View all jobs" }} />
        {jobs.length ? (
          <div className="grid gap-3 lg:grid-cols-2">{jobs.map((j) => <JobCard key={j.id} j={j} />)}</div>
        ) : (
          <p className="card p-8 text-center text-muted">New jobs are posted daily. <Link className="link" href="/signup?role=gym">Post the first one.</Link></p>
        )}
      </section>

      {/* 9. Cities */}
      <section className="bg-white py-20">
        <div className="container-x">
          <Head eyebrow="Near you" title="Gym jobs in popular cities" link={{ href: "/locations", label: "All locations" }} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {POPULAR_CITIES.slice(0, 12).map((c) => {
              return (
                <Link key={c.city} href={`/gym-trainer-jobs/${slugify(c.state)}/${slugify(c.city)}`} className="group flex items-center justify-between rounded-2xl border border-line p-4 transition hover:border-brand/40 hover:bg-brand/[.03]">
                  <div>
                    <p className="font-semibold">{c.city}</p>
                    <p className="text-xs text-muted">{c.state}</p>
                  </div>
                  <ArrowRight size={16} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Salary guide */}
      <section className="container-x py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Salary guide</p>
            <h2 className="h-display mt-3 text-3xl sm:text-4xl">What do gym trainers earn in India?</h2>
            <p className="mt-4 text-muted">Indicative monthly ranges in metro cities. Personal training incentives can add 30–100% on top for good trainers.</p>
            <Link href="/jobs" className="btn-ghost mt-6">See real salaries in jobs <ArrowRight size={16} /></Link>
          </div>
          <div className="card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-muted"><tr><th className="px-5 py-3">Role</th><th className="px-5 py-3">Monthly salary</th><th className="hidden px-5 py-3 sm:table-cell">Experience</th></tr></thead>
              <tbody className="divide-y divide-line">
                {SALARY.map(([r, sal, exp]) => (
                  <tr key={r}><td className="px-5 py-3.5 font-semibold">{r}</td><td className="px-5 py-3.5 text-soft">{sal}</td><td className="hidden px-5 py-3.5 text-muted sm:table-cell">{exp}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 11. Certifications */}
      <section className="bg-white py-20">
        <div className="container-x">
          <Head eyebrow="Get noticed" title="Certifications gyms look for" sub="Add them to your profile. Gyms filter and shortlist by certification." center />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {CERTS.map(([c, d]) => (
              <div key={c} className="rounded-2xl border border-line p-5 text-center">
                <p className="h-display text-xl text-brand">{c}</p>
                <p className="mt-1 text-xs text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Pricing */}
      <section id="pricing" className="container-x py-20">
        <Head eyebrow="Pricing" title={s.pricingEnabled ? "Simple pricing in ₹" : "Free during launch"} sub="Onboarding is always free for trainers and gyms." center />
        <PricingCards s={s} />
      </section>

      {/* 13. FAQ */}
      <section className="bg-white py-20">
        <div className="container-x max-w-3xl">
          <Head eyebrow="FAQ" title="Questions, answered" center />
          <div className="space-y-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-line p-5 open:bg-slate-50">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">{q}<span className="text-xl text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm text-soft">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 14. For gym owners */}
      <section className="container-x py-20">
        <div className="grid items-center gap-10 rounded-[2rem] border border-line bg-white p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">For gym owners</p>
            <h2 className="h-display mt-3 text-3xl sm:text-4xl">Stop waiting for referrals. Hire this week.</h2>
            <p className="mt-4 text-muted">Post one vacancy and trainers from your area apply with their photos, stats and contact details. Shortlist, call and hire from one dashboard.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/signup?role=gym" className="btn-primary">Register your gym <ArrowRight size={16} /></Link>
              <Link href="/login" className="btn-ghost">Gym log in</Link>
            </div>
          </div>
          <div>
          <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-3xl bg-slate-200">
            <Image src="/images/site/gym-owners.webp" alt="Gym owner hiring a trainer" fill unoptimized sizes="(max-width: 1024px) 100vw, 560px" className="object-cover" />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-fg shadow"><BadgeCheck size={14} className="text-work" /> Hired in 5 days</span>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {["Filter by area, city & state", "See physique photos & BMI", "Phone, WhatsApp & email of applicants", "Shortlist, hire or reject in one tap", "Open to work badge saves calls", "Free gym registration"].map((x) => (
              <li key={x} className="flex items-start gap-3 rounded-2xl bg-ink p-4 text-sm font-medium"><BadgeCheck size={18} className="mt-0.5 shrink-0 text-brand" /> {x}</li>
            ))}
          </ul>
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

function Head({ eyebrow, title, sub, link, center }: { eyebrow: string; title: string; sub?: string; link?: { href: string; label: string }; center?: boolean }) {
  return (
    <div className={`mb-10 flex flex-wrap items-end gap-4 ${center ? "justify-center text-center" : "justify-between"}`}>
      <div className={center ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">{title}</h2>
        {sub && <p className="mt-3 text-muted">{sub}</p>}
      </div>
      {link && <Link href={link.href} className="link flex shrink-0 items-center gap-1 text-sm">{link.label} <ArrowRight size={14} /></Link>}
    </div>
  );
}

function HowCard({ icon, image, title, steps, href, cta, dark }: { icon: React.ReactNode; image: string; title: string; steps: [typeof Camera, string, string][]; href: string; cta: string; dark?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl p-7 sm:p-9 ${dark ? "bg-navy text-white" : "border border-line bg-ink"}`}>
      <div className="relative -mx-7 -mt-7 mb-7 h-44 overflow-hidden sm:-mx-9 sm:-mt-9 sm:h-52">
        <Image src={image} alt="" fill unoptimized sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-t ${dark ? "from-navy" : "from-ink"} to-transparent`} />
      </div>
      <div className="mb-7 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-white">{icon}</span>
        <h3 className={`h-display text-2xl ${dark ? "!text-white" : ""}`}>{title}</h3>
      </div>
      <ol className="space-y-6">
        {steps.map(([Icon, t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${dark ? "bg-white/10 text-brand" : "bg-white text-brand ring-1 ring-line"}`}>{i + 1}</span>
            <div>
              <p className="flex items-center gap-2 font-semibold"><Icon size={16} className={dark ? "text-slate-400" : "text-muted"} /> {t}</p>
              <p className={`text-sm ${dark ? "text-slate-300" : "text-muted"}`}>{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={href} className="btn-primary mt-8">{cta} <ArrowRight size={16} /></Link>
    </div>
  );
}

function MockCards() {
  const people = [
    { n: "Rahul S.", c: "Andheri, Mumbai", img: "rahul", s: ["5y", `5'11"`, "23.4"], pos: "left-0 top-12 -rotate-6" },
    { n: "Priya K.", c: "Koramangala, Bengaluru", img: "priya", s: ["3y", `5'5"`, "21.0"], pos: "right-0 top-4 rotate-6" },
    { n: "Aman V.", c: "Sector 29, Gurugram", img: "aman", s: ["7y", `6'0"`, "24.8"], pos: "left-1/2 top-36 -translate-x-1/2" },
  ];
  return (
    <>
      {people.map((p) => (
        <div key={p.n} className={`card absolute w-56 overflow-hidden ${p.pos}`}>
          <div className="relative aspect-[4/5] bg-slate-200">
            <Image src={`/images/trainers/${p.img}.webp`} alt="" fill unoptimized priority sizes="224px" className="object-cover" />
            <div className="absolute left-3 top-3"><OpenToWorkBadge small /></div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
              <p className="font-bold">{p.n}</p>
              <p className="text-xs text-white/80">{p.c}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 p-3 text-center">
            {["Exp", "Height", "BMI"].map((l, i) => (
              <div key={l} className="rounded-xl bg-slate-50 py-2"><div className="text-sm font-bold">{p.s[i]}</div><div className="text-[10px] uppercase text-muted">{l}</div></div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
