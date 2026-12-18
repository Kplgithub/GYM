import type { Metadata } from "next";
import { requireGym } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { JobForm } from "@/components/gym/JobForm";
import { GymNav } from "@/components/gym/GymNav";

export const metadata: Metadata = { title: "Post a job", robots: { index: false } };

export default async function NewJob() {
  const { gym } = await requireGym();
  const s = await getSettings();
  return (
    <div className="container-x py-10">
      <GymNav active="/gym/jobs/new" />
      <h1 className="h-display mb-2 text-3xl">Post a trainer vacancy</h1>
      <p className="mb-8 text-muted">Trainers in {gym.city} get to see it right away. You&apos;ll see every applicant&apos;s physique, stats and contact.</p>
      <div className="card max-w-3xl p-5 sm:p-8">
        <JobForm
          defaults={gym}
          priceNote={s.pricingEnabled ? `Posting a job costs ₹${s.jobPostPrice} and keeps it live for ${s.jobPostDays} days. You'll pay on the next step. Paid gyms unlock full trainer profiles and contacts.` : undefined}
        />
      </div>
    </div>
  );
}
