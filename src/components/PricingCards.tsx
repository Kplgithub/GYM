import Link from "next/link";
import { Check } from "lucide-react";
import type { PricingSettings } from "@/lib/settings";

export function PricingCards({ s }: { s: PricingSettings }) {
  const free = !s.pricingEnabled;
  const plans = [
    {
      name: "For trainers",
      price: free ? "Free" : `₹${s.trainerPremiumPrice}`,
      per: free ? "for now" : `/ ${s.premiumDays} days`,
      cta: "Join as trainer",
      href: "/signup?role=trainer",
      features: ["Free onboarding & profile", "Physique photos, height, weight, BMI", "Open to work badge", "Listed in city & area searches", "Apply to unlimited gym jobs"],
    },
    {
      name: "For gyms",
      price: free ? "Free" : `₹${s.jobPostPrice}`,
      per: free ? "for now" : `/ job post · ${s.jobPostDays} days`,
      cta: "Register your gym",
      href: "/signup?role=gym",
      features: ["Free gym registration", "Search trainers near your gym", "Unlimited applicants per post", "Full profiles with phone & email", "Shortlist & hire in one place"],
      hot: true,
    },
  ];
  return (
    <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
      {plans.map((p) => (
        <div key={p.name} className={`card relative overflow-hidden p-7 ${p.hot ? "border-brand/50" : ""}`}>
          {p.hot && <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-brand/15 blur-3xl" />}
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted">{p.name}</h3>
          <div className="mt-3 flex items-end gap-1.5">
            <span className="h-display text-5xl">{p.price}</span>
            <span className="mb-1.5 text-sm text-muted">{p.per}</span>
          </div>
          <ul className="my-6 space-y-2.5 text-sm">
            {p.features.map((f) => <li key={f} className="flex gap-2"><Check size={18} className="shrink-0 text-brand" /> {f}</li>)}
          </ul>
          <Link href={p.href} className={`${p.hot ? "btn-primary" : "btn-ghost"} w-full`}>{p.cta}</Link>
        </div>
      ))}
    </div>
  );
}
