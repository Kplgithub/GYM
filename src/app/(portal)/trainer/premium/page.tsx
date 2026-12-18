import type { Metadata } from "next";
import { PortalTitle } from "@/components/portal/PortalTitle";
import Link from "next/link";
import { Check, Crown } from "lucide-react";
import { requireTrainer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { isPremium } from "@/lib/access";
import { PayButton } from "@/components/PayButton";

export const metadata: Metadata = { title: "Trainer Premium", robots: { index: false } };

const REASONS: Record<string, string> = {
  apply: "Applying to gym jobs needs an active Premium plan.",
  "open-to-work": "Showing your profile as Open to work needs an active Premium plan.",
};

export default async function Premium({ searchParams }: { searchParams: Promise<{ reason?: string; job?: string }> }) {
  const { trainer } = await requireTrainer();
  const s = await getSettings();
  const sp = await searchParams;
  const premium = isPremium(trainer);
  const back = sp.job ? `/jobs/${sp.job}` : "/trainer?welcome=1";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <PortalTitle title="Plan & premium" />
      {!s.pricingEnabled ? (
        <div className="card mx-auto max-w-xl p-8 text-center">
          <Crown className="mx-auto mb-3 text-brand" size={32} />
          <h1 className="h-display text-2xl">Everything is free right now 🎉</h1>
          <p className="mt-2 text-muted">Your profile is visible to gyms and you can apply to any job at no cost.</p>
          <Link href="/jobs" className="btn-primary mt-6">Browse jobs</Link>
        </div>
      ) : (
        <div className="mx-auto max-w-xl">
          {sp.reason && REASONS[sp.reason] && <p className="mb-4 rounded-xl bg-ember/10 px-4 py-3 text-sm text-orange-800 ring-1 ring-ember/30">{REASONS[sp.reason]}</p>}
          <div className="card relative overflow-hidden border-brand/40 p-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/20 blur-3xl" />
            <span className="chip-brand"><Crown size={12} /> Trainer Premium</span>
            <div className="mt-4 flex items-end gap-1">
              <span className="h-display text-5xl">₹{s.trainerPremiumPrice}</span>
              <span className="mb-1.5 text-muted">/ {s.premiumDays} days</span>
            </div>
            <ul className="my-6 space-y-3 text-sm">
              {[
                "Profile listed in gym searches across your city & area",
                "Open to work badge on your profile",
                "Apply to unlimited gym jobs",
                "Gyms see your physique, stats & contact when you apply",
                "Priority placement in city pages",
              ].map((f) => (
                <li key={f} className="flex gap-2"><Check size={18} className="shrink-0 text-brand" /> {f}</li>
              ))}
            </ul>
            {premium && (
              <p className="mb-4 text-sm text-brand">
                Active till {trainer.premiumUntil!.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}. Paying again adds {s.premiumDays} days.
              </p>
            )}
            <PayButton purpose="TRAINER_PREMIUM" label={premium ? `Extend for ₹${s.trainerPremiumPrice}` : `Pay ₹${s.trainerPremiumPrice} & go live`} description="Trainer Premium (monthly)" successUrl={back} className="btn-primary w-full" />
            <p className="mt-3 text-center text-xs text-muted">Secure payment via Razorpay · UPI, cards, netbanking</p>
          </div>
        </div>
      )}
    </div>
  );
}
