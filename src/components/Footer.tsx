import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Building2, ChevronDown, Dumbbell, Mail, MapPin } from "lucide-react";
import { POPULAR_CITIES, STATES } from "@/lib/india";
import { SPECIALIZATIONS } from "@/lib/constants";
import { slugify } from "@/lib/slug";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import { Logo } from "./Logo";

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Trainers", links: [["Find gym jobs", "/jobs"], ["Create free profile", "/signup?role=trainer"], ["Trainer premium", "/pricing"], ["Log in", "/login"]] },
  { title: "Gyms", links: [["Search trainers", "/trainers"], ["Open to work", "/trainers?open=1"], ["Post a vacancy", "/signup?role=gym"], ["Register gym", "/signup?role=gym"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"], ["Locations", "/locations"], ["Pricing", "/pricing"]] },
];

export function Footer() {
  return (
    <footer className="relative mt-28 overflow-hidden bg-[#0a0f1a] text-slate-300">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />

      {/* Two doors */}
      <div className="container-x relative pt-16">
        <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-brand">Two sides. One gym floor.</p>
        <h2 className="h-display mx-auto mt-3 max-w-2xl text-center text-3xl !text-white sm:text-5xl">Which one are you?</h2>
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Door
            href="/signup?role=trainer"
            label="I'm a trainer"
            title="Get found by gyms near you"
            points={["Free profile with physique & BMI", "Open to work badge", "Apply in one tap"]}
            preview={
              <div className="w-52 rotate-3 rounded-2xl bg-white p-3 text-fg shadow-2xl transition duration-500 group-hover:rotate-0">
                <div className="relative h-28 overflow-hidden rounded-xl bg-slate-200">
                  <Image src="/images/trainers/aman.webp" alt="" fill unoptimized sizes="200px" className="object-cover object-top" />
                  <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-work px-2 py-0.5 text-[9px] font-bold uppercase text-white"><span className="h-1.5 w-1.5 rounded-full bg-white" /> Open to work</span>
                </div>
                <p className="mt-2 flex items-center gap-1 text-sm font-bold">Your name <BadgeCheck size={13} className="text-sky-500" /></p>
                <div className="mt-1.5 grid grid-cols-3 gap-1 text-center text-[10px]">
                  {[["5'10\"", "Height"], ["76kg", "Weight"], ["23.9", "BMI"]].map(([v, l]) => (
                    <div key={l} className="rounded-md bg-slate-100 py-1"><b className="block">{v}</b><span className="text-muted">{l}</span></div>
                  ))}
                </div>
              </div>
            }
          />
          <Door
            href="/signup?role=gym"
            label="I'm hiring"
            title="Hire trainers this week"
            points={["Search by area & city", "See photos, stats & contacts", "Shortlist & hire in one place"]}
            accent
            preview={
              <div className="w-56 -rotate-3 space-y-2 transition duration-500 group-hover:rotate-0">
                {["Personal Trainer", "Yoga Instructor"].map((t, i) => (
                  <div key={t} className="rounded-2xl bg-white p-3 text-fg shadow-2xl">
                    <div className="flex items-center gap-2">
                      <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-slate-200"><Image src={`/images/gyms/gym-${i + 1}-logo.webp`} alt="" fill unoptimized sizes="32px" className="object-cover" /></span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold">{t}</p>
                        <p className="flex items-center gap-1 text-[10px] text-muted"><MapPin size={9} /> {i ? "Bandra, Mumbai" : "Saket, Delhi"}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className="rounded-full bg-brand/10 px-2 py-0.5 font-semibold text-brand-dark">₹{i ? "20k–35k" : "25k–40k"}</span>
                      <span className="font-semibold text-work">{i ? "Shortlisted" : "New applicant"}</span>
                    </div>
                  </div>
                ))}
              </div>
            }
          />
        </div>
      </div>

      {/* Links */}
      <div className="container-x relative mt-20 grid gap-12 border-t border-white/10 pt-14 lg:grid-cols-[1.15fr_1.85fr] lg:items-start">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-white/[.07] to-white/[.02] p-6 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-brand/25 blur-3xl" />
          <div className="relative">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              India&apos;s hiring platform for the fitness industry. Trainers show what they&apos;re made of. Gyms hire the right fit, faster.
            </p>

            <form action="/jobs" className="mt-6">
              <label htmlFor="footer-city" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">Find gym jobs in your city</label>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0a0f1a] p-1.5 pl-4 focus-within:border-brand/60">
                <MapPin size={16} className="shrink-0 text-brand" />
                <input id="footer-city" name="city" placeholder="e.g. Mumbai, Pune, Delhi" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500" />
                <button className="btn-primary btn-sm shrink-0">Search</button>
              </div>
            </form>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <Link href="/signup?role=trainer" className="flex items-center gap-2 rounded-2xl bg-white/[.05] p-3 text-sm font-semibold text-white transition hover:bg-white/10">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand/20 text-brand"><Dumbbell size={16} /></span> Join as trainer
              </Link>
              <Link href="/signup?role=gym" className="flex items-center gap-2 rounded-2xl bg-white/[.05] p-3 text-sm font-semibold text-white transition hover:bg-white/10">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand/20 text-brand"><Building2 size={16} /></span> Register gym
              </Link>
            </div>

            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5 text-sm">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><Mail size={16} /></span>
              <span><span className="block text-[11px] text-slate-500">Questions? Write to us</span><span className="font-semibold text-white hover:text-brand">{CONTACT_EMAIL}</span></span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pt-2 sm:grid-cols-4 lg:pl-6">
          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{c.title}</h3>
              <ul className="space-y-3 text-sm">
                {c.links.map(([l, h]) => (
                  <li key={l}><Link className="group inline-flex items-center gap-1 text-slate-300 transition hover:text-white" href={h}>{l}<ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" /></Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Top cities</h3>
            <ul className="space-y-3 text-sm">
              {POPULAR_CITIES.slice(0, 5).map((c) => (
                <li key={c.city}><Link className="text-slate-300 transition hover:text-white" href={`/gym-trainer-jobs/${slugify(c.state)}/${slugify(c.city)}`}>{c.city}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Quick links as chips */}
      <div className="container-x relative mt-14 space-y-7 border-t border-white/10 pt-10">
        <ChipRow title="Gym trainer jobs by city">
          {POPULAR_CITIES.map((c) => <Link key={c.city} className={CHIP} href={`/gym-trainer-jobs/${slugify(c.state)}/${slugify(c.city)}`}><MapPin size={11} className="text-brand" /> {c.city}</Link>)}
        </ChipRow>
        <ChipRow title="Hire trainers by specialization">
          {SPECIALIZATIONS.slice(0, 14).map((s) => <Link key={s} className={CHIP} href={`/trainers?spec=${encodeURIComponent(s)}`}>{s}</Link>)}
        </ChipRow>
        <details className="group">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
            Trainers by state <ChevronDown size={14} className="transition group-open:rotate-180" />
          </summary>
          <div className="mt-3 flex flex-wrap gap-2">
            {STATES.map((s) => <Link key={s} className={CHIP} href={`/gym-trainers/${slugify(s)}`}>{s}</Link>)}
          </div>
        </details>
      </div>

      {/* Giant wordmark */}
      <div className="relative mt-16 select-none overflow-hidden" aria-hidden>
        <p className="h-display whitespace-nowrap text-center text-[19vw] leading-[0.8] !text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.2)]">
          {SITE_NAME.toUpperCase()}
        </p>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-5 py-6 md:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} {SITE_NAME}</span>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/refund-policy" className="hover:text-white">Refunds</Link>
            <span>Made in India 🇮🇳</span>
          </div>
          <div className="flex gap-2">
            <StoreBadge store="App Store" />
            <StoreBadge store="Google Play" />
          </div>
        </div>
      </div>
    </footer>
  );
}

function Door({ href, label, title, points, preview, accent }: { href: string; label: string; title: string; points: string[]; preview: React.ReactNode; accent?: boolean }) {
  return (
    <Link href={href} className={`group relative flex min-h-64 items-center justify-between gap-6 overflow-hidden rounded-[2rem] p-7 transition sm:p-9 ${accent ? "bg-gradient-to-br from-brand to-orange-500" : "border border-white/10 bg-white/[.04] hover:bg-white/[.06]"}`}>
      <div className="relative z-10 max-w-xs">
        <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${accent ? "bg-white/20 text-white" : "bg-brand/15 text-brand"}`}>{label}</span>
        <h3 className="h-display mt-4 text-2xl !text-white sm:text-3xl">{title}</h3>
        <ul className={`mt-4 space-y-1.5 text-sm ${accent ? "text-white/90" : "text-slate-400"}`}>
          {points.map((p) => <li key={p} className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${accent ? "bg-white" : "bg-brand"}`} />{p}</li>)}
        </ul>
        <span className={`mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition group-hover:gap-3 ${accent ? "bg-navy text-white" : "bg-white text-fg"}`}>Get started <ArrowUpRight size={16} /></span>
      </div>
      <div className="hidden shrink-0 sm:block">{preview}</div>
    </Link>
  );
}

const CHIP = "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.04] px-3.5 py-1.5 text-xs text-slate-300 transition hover:-translate-y-px hover:border-brand/60 hover:bg-brand/10 hover:text-white";

function ChipRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-brand">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function StoreBadge({ store }: { store: "App Store" | "Google Play" }) {
  return (
    <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.03] px-3 py-1.5 text-white" aria-label={`Coming soon on ${store}`}>
      {store === "App Store" ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M16.37 12.6c-.02-2.2 1.8-3.27 1.88-3.32-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.76.73 1.05 1.6 2.24 2.74 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.3-3.52ZM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.3-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.21Z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M4 3.5v17l9.5-8.5L4 3.5Zm10.6 9.5 2.4 2.2-10 5.7 7.6-7.9Zm0-2L7 3.1l10 5.7-2.4 2.2Zm3.6.1 2.8 1.6c.7.4.7 1.2 0 1.6l-2.8 1.6-2.6-2.4 2.6-2.4Z" /></svg>
      )}
      <span className="leading-none"><span className="block text-[8px] text-slate-400">Coming soon</span><span className="text-xs font-semibold">{store}</span></span>
    </span>
  );
}
