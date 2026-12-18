import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireGym } from "@/lib/auth";
import { db } from "@/lib/db";
import { JobForm } from "@/components/gym/JobForm";
import { GymNav } from "@/components/gym/GymNav";

export const metadata: Metadata = { title: "Edit job", robots: { index: false } };

export default async function EditJob({ params }: { params: Promise<{ id: string }> }) {
  const { gym } = await requireGym();
  const { id } = await params;
  const job = await db.job.findFirst({ where: { id, gymId: gym.id } });
  if (!job) notFound();
  return (
    <div className="container-x py-10">
      <GymNav active="" />
      <h1 className="h-display mb-8 text-3xl">Edit job</h1>
      <div className="card max-w-3xl p-5 sm:p-8">
        <JobForm job={job} defaults={gym} />
      </div>
    </div>
  );
}
