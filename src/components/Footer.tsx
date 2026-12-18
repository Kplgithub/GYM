import Link from "next/link";
import { POPULAR_CITIES } from "@/lib/india";
import { slugify } from "@/lib/slug";
import { SITE_NAME } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-navy text-slate-300">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="space-y-3">
          <Logo light />
          <p className="text-sm text-slate-400">
            The fastest way for gym trainers to find vacancies and for gyms to hire verified fitness professionals across India.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Gym trainer jobs</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-400">
            {POPULAR_CITIES.slice(0, 10).map((c) => (
              <li key={c.city}>
                <Link className="hover:text-white" href={`/gym-trainer-jobs/${slugify(c.state)}/${slugify(c.city)}`}>
                  Jobs in {c.city}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Hire trainers</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-400">
            {POPULAR_CITIES.slice(0, 10).map((c) => (
              <li key={c.city}>
                <Link className="hover:text-white" href={`/gym-trainers/${slugify(c.state)}/${slugify(c.city)}`}>
                  Trainers in {c.city}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">{SITE_NAME}</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link className="hover:text-white" href="/signup?role=trainer">Join as trainer</Link></li>
            <li><Link className="hover:text-white" href="/signup?role=gym">Register your gym</Link></li>
            <li><Link className="hover:text-white" href="/pricing">Pricing</Link></li>
            <li><Link className="hover:text-white" href="/locations">All locations</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {SITE_NAME}. Made in India for the fitness industry.
      </div>
    </footer>
  );
}
