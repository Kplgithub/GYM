import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { PricingCards } from "@/components/PricingCards";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Pricing — Simple plans for trainers and gyms",
  description: "Simple pricing in rupees for gym trainers and gyms. Free onboarding for everyone.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const s = await getSettings();
  return (
    <div className="grain">
      <div className="container-x py-16 text-center">
        <h1 className="h-display text-4xl sm:text-6xl">{s.pricingEnabled ? "Simple pricing in ₹" : "Free for everyone right now"}</h1>
        <p className="mx-auto mb-12 mt-4 max-w-xl text-muted">
          {s.pricingEnabled ? "No hidden fees. Onboarding is always free. Pay only when you want to get hired or hire." : "Create your profile, post jobs and hire trainers at zero cost during our launch."}
        </p>
        <div className="text-left"><PricingCards s={s} /></div>
      </div>
    </div>
  );
}
