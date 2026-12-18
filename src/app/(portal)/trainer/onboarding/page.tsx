import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { Steps } from "@/components/Steps";
import { BasicsForm, BodyForm, LocationForm, PhotosForm, SkillsForm } from "@/components/trainer/StepForms";

export const metadata: Metadata = { title: "Trainer onboarding", robots: { index: false } };

const STEPS = ["About you", "Location", "Body stats", "Skills", "Photos"];
const TITLES = [
  ["Tell gyms who you are", "Your basic details and contact. Contact details are only shown to gyms you apply to or that unlock profiles."],
  ["Where do you want to work?", "Gyms near you will find you first."],
  ["Your body stats", "Height, weight and BMI. Gyms love trainers who walk the talk."],
  ["Skills & expectations", "What you're great at and what you expect."],
  ["Show your physique", "Upload a profile photo and physique photos."],
];

export default async function TrainerOnboarding({ searchParams }: { searchParams: Promise<{ step?: string }> }) {
  const user = await requireUser("TRAINER");
  const t = user.trainer;
  if (t?.onboardingComplete) redirect("/trainer");
  const maxReached = t?.onboardingStep ?? 1;
  const step = Math.min(Math.max(Number((await searchParams).step) || maxReached, 1), maxReached, 5);
  const props = { t, mode: "onboard" as const };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
      <Steps steps={STEPS} current={step} maxReached={maxReached} hrefFor={(n) => `/trainer/onboarding?step=${n}`} />
      <h1 className="h-display text-3xl sm:text-4xl">{TITLES[step - 1][0]}</h1>
      <p className="mb-8 mt-2 text-muted">{TITLES[step - 1][1]}</p>
      <div className="card p-5 sm:p-8">
        {step === 1 && <BasicsForm {...props} defaults={{ name: user.name, phone: user.phone, email: user.email ?? "" }} />}
        {step === 2 && <LocationForm {...props} />}
        {step === 3 && <BodyForm {...props} />}
        {step === 4 && <SkillsForm {...props} />}
        {step === 5 && <PhotosForm {...props} />}
      </div>
    </div>
  );
}
