import type { Metadata } from "next";
import Link from "next/link";
import { requireGym } from "@/lib/auth";
import { GymForm } from "@/components/gym/GymForm";
import { GymNav } from "@/components/gym/GymNav";

export const metadata: Metadata = { title: "Gym profile", robots: { index: false } };

export default async function GymProfilePage() {
  const { user, gym } = await requireGym();
  return (
    <div className="container-x py-10">
      <GymNav active="/gym/profile" />
      <div className="mb-4 flex justify-end">
        <Link href={`/gyms/${gym.slug}`} className="link text-sm">View public page →</Link>
      </div>
      <div className="card max-w-3xl p-5 sm:p-8">
        <GymForm g={gym} mode="edit" defaults={{ name: user.name, phone: user.phone, email: user.email }} />
      </div>
    </div>
  );
}
