import type { Metadata } from "next";
import Link from "next/link";
import { INDIA, STATES } from "@/lib/india";
import { slugify } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Gym Trainer Jobs & Trainers by State and City",
  description: "Browse gym trainer jobs and personal trainers in every state and city of India.",
  alternates: { canonical: "/locations" },
};

export default function LocationsPage() {
  return (
    <div className="container-x py-10">
      <h1 className="h-display text-3xl sm:text-5xl">All locations</h1>
      <p className="mb-10 mt-2 text-muted">Pick your state or city to see gym jobs and trainers near you.</p>
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {STATES.map((s) => {
          const ss = slugify(s);
          return (
            <section key={s} className="card mb-6 break-inside-avoid p-5">
              <h2 className="mb-3 font-bold">
                <Link href={`/gym-trainer-jobs/${ss}`} className="hover:text-lime">{s}</Link>
              </h2>
              <ul className="space-y-1.5 text-sm">
                {INDIA[s].map((c) => (
                  <li key={c} className="flex justify-between gap-2 text-muted">
                    <Link className="hover:text-white" href={`/gym-trainer-jobs/${ss}/${slugify(c)}`}>Jobs in {c}</Link>
                    <Link className="hover:text-white" href={`/gym-trainers/${ss}/${slugify(c)}`}>Trainers</Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
