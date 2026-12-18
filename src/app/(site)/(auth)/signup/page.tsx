import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/AuthForms";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Join free — trainers & gyms",
  description: "Create a free account. Trainers onboard their profile and physique, gyms post vacancies and hire.",
  alternates: { canonical: "/signup" },
};

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  if (await getUser()) redirect("/dashboard");
  const { role } = await searchParams;
  return (
    <>
      <h1 className="h-display mb-1 text-3xl">Join for free</h1>
      <p className="mb-6 text-sm text-muted">Your mobile number is verified by OTP. No password needed.</p>
      <SignupForm defaultRole={role === "gym" ? "GYM" : "TRAINER"} />
    </>
  );
}
