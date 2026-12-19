import type { Metadata } from "next";
import { PortalTitle } from "@/components/portal/PortalTitle";
import Link from "next/link";
import { requireGym } from "@/lib/auth";
import { GymForm } from "@/components/gym/GymForm";

export const metadata: Metadata = { title: "Gym profile", robots: { index: false } };

export default async function GymProfilePage() {
  const { user, gym } = await requireGym();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <PortalTitle title="Gym profile" sub="This is what trainers see when they open your gym." />
      <div className="mb-4 flex justify-end">
        <Link href={`/gyms/${gym.slug}`} className="link text-sm">Preview as trainer →</Link>
      </div>
      <div className="card max-w-3xl p-5 sm:p-8">
        <GymForm g={gym} mode="edit" defaults={{ name: user.name, phone: user.phone, email: user.email ?? "" }} />
      </div>
    </div>
  );
}
