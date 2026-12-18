import Link from "next/link";
import { ArrowRight, Building2, Dumbbell, Mail, Route } from "lucide-react";
import { POPULAR_CITIES, STATES } from "@/lib/india";
import { SPECIALIZATIONS } from "@/lib/constants";
import { slugify } from "@/lib/slug";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import { Logo } from "./Logo";

const CARDS = [
  { tag: "For trainers", title: "Get hired by gyms", text: "Show your physique, stats and area. Apply to gyms near you in one tap.", cta: "Create free profile", href: "/signup?role=trainer", icon: Dumbbell, bg: "from-orange-500 via-brand to-rose-600" },
  { tag: "For gyms", title: "Hire trainers fast", text: "Search local trainers or post a vacancy and get applicants the same day.", cta: "Register your gym", href: "/signup?role=gym", icon: Building2, bg: "from-slate-700 via-slate-800 to-slate-900" },
  { tag: "How it works", title: "From profile to job", text: "Three simple steps. No middlemen, no referrals, no waiting.", cta: "See how it works", href: "/#how-it-works", icon: Route, bg: "from-emerald-600 via-teal-700 to-slate-900" },
];

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "For trainers", links: [["Find gym jobs", "/jobs"], ["Create profile", "/signup?role=trainer"], ["Trainer premium", "/pricing"], ["Trainer log in", "/login"]] },
  { title: "For gyms", links: [["Search trainers", "/trainers"], ["Open to work trainers", "/trainers?open=1"], ["Post a vacancy", "/signup?role=gym"], ["Gym log in", "/login"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"], ["All locations", "/locations"], ["Pricing", "/pricing"]] },
  { title: "Legal", links: [["Privacy Policy", "/privacy"], ["Terms of Service", "/terms"], ["Refund Policy", "/refund-policy"]] },
];

const pill = "rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 text-xs text-slate-300 transition hover:border-brand/60 hover:text-white";

export function Footer() {
  return (
    <footer className="mt-24 bg-[#0a0f1a] text-slate-300">
      <div className="container-x pt-14">
        {/* Feature cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {CARDS.map(({ tag, title, text, cta, href, icon: Icon, bg }) => (
            <Link key={tag} href={href} className={`group relative flex min-h-56 flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br ${bg} p-6`}>
              <div className="dots absolute inset-0 opacity-25" />
              <Icon className="absolute -right-6 -top-6 h-40 w-40 text-white/10 transition duration-500 group-hover:rotate-6 group-hover:scale-110" strokeWidth={1.2} />
              <span className="absolute left-5 top-5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-fg">{tag}</span>
              <div className="relative">
                <h3 className="h-display text-2xl !text-white">{title}</h3>
                <p className="mt-1 text-sm text-white/80">{text}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white">{cta} <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA band */}
        <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-brand to-orange-400 px-7 py-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="h-display text-xl !text-white sm:text-2xl">Looking for a new gym right now?</h3>
            <p className="text-sm text-white/85">Turn on Open to work and let gyms near you find you.</p>
          </div>
          <Link href="/signup?role=trainer" className="btn bg-white text-fg hover:bg-slate-100">Join as trainer</Link>
        </div>
      </div>

      <div className="mt-14 border-t border-white/10">
        <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-xs space-y-4">
            <Logo light />
            <p className="text-sm leading-relaxed text-slate-400">
              A hiring platform where gym trainers show their physique, stats and location, and gyms hire them quickly by area, city and skill.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-brand"><Mail size={16} /> {CONTACT_EMAIL}</a>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLS.map((c) => (
              <div key={c.title}>
                <h3 className="mb-4 text-sm font-semibold text-white">{c.title}</h3>
                <ul className="space-y-2.5 text-sm">
                  {c.links.map(([l, h]) => <li key={l}><Link className="text-slate-400 transition hover:text-white" href={h}>{l}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="container-x space-y-6 border-t border-white/10 py-10">
          <ChipRow title="Hire by specialization">
            {SPECIALIZATIONS.map((s) => <Link key={s} className={pill} href={`/trainers?spec=${encodeURIComponent(s)}`}>{s}</Link>)}
          </ChipRow>
          <ChipRow title="Gym trainer jobs by city">
            {POPULAR_CITIES.map((c) => <Link key={c.city} className={pill} href={`/gym-trainer-jobs/${slugify(c.state)}/${slugify(c.city)}`}>Jobs in {c.city}</Link>)}
          </ChipRow>
          <ChipRow title="Hire trainers by state">
            {STATES.map((s) => <Link key={s} className={pill} href={`/gym-trainers/${slugify(s)}`}>{s}</Link>)}
          </ChipRow>
        </div>

        <div className="container-x flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 sm:flex-row">
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} {SITE_NAME}. All rights reserved. Made in India 🇮🇳</p>
          <div className="flex gap-3">
            <StoreBadge store="App Store" />
            <StoreBadge store="Google Play" />
          </div>
        </div>
      </div>
    </footer>
  );
}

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
    <span className="flex items-center gap-2 rounded-xl border border-white/20 px-3.5 py-2 text-white" aria-label={`Coming soon on ${store}`}>
      {store === "App Store" ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M16.37 12.6c-.02-2.2 1.8-3.27 1.88-3.32-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.76.73 1.05 1.6 2.24 2.74 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.3-3.52ZM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.3-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.21Z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M4 3.5v17l9.5-8.5L4 3.5Zm10.6 9.5 2.4 2.2-10 5.7 7.6-7.9Zm0-2L7 3.1l10 5.7-2.4 2.2Zm3.6.1 2.8 1.6c.7.4.7 1.2 0 1.6l-2.8 1.6-2.6-2.4 2.6-2.4Z" /></svg>
      )}
      <span className="leading-none"><span className="block text-[9px] text-slate-400">Coming soon on</span><span className="text-sm font-semibold">{store}</span></span>
    </span>
  );
}
