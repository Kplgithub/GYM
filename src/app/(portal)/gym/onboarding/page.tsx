import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { GymForm } from "@/components/gym/GymForm";

export const metadata: Metadata = { title: "Register your gym", robots: { index: false } };

export default async function GymOnboarding() {
  const user = await requireUser("GYM");
  if (user.gym?.onboardingComplete) redirect("/gym");
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
      <h1 className="h-display text-3xl sm:text-4xl">Register your gym</h1>
      <p className="mb-8 mt-2 text-muted">Add your gym once. Then post vacancies and find trainers in your area.</p>
      <div className="card p-5 sm:p-8">
        <GymForm g={user.gym} mode="onboard" defaults={{ name: user.name, phone: user.phone, email: user.email ?? "" }} />
      </div>
    </div>
  );
}
