import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getUser()) redirect("/dashboard");
  const { next } = await searchParams;
  return (
    <>
      <h1 className="h-display mb-1 text-3xl">Welcome back</h1>
      <p className="mb-6 text-sm text-muted">Log in with your mobile number. We will send you an OTP.</p>
      <LoginForm next={next} />
    </>
  );
}
