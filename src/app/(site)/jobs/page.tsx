import type { Metadata } from "next";
import Link from "next/link";
import { searchJobs, type JobFilters as F } from "@/lib/search";
import { JobFilters } from "@/components/Filters";
import { JobCard } from "@/components/Cards";
import { Pagination } from "@/components/Pagination";
import { Empty } from "@/components/Empty";

type SP = Promise<F>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Object.entries(sp).some(([k, v]) => k !== "page" && v);
  return {
    title: "Gym Trainer Jobs in India — Latest Vacancies",
    description: "Latest gym trainer, personal trainer, yoga, zumba and fitness instructor jobs from gyms near you. Apply directly and get hired fast.",
    alternates: { canonical: "/jobs" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function JobsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { items, total, page, pages } = await searchJobs(sp);
  return (
    <div className="container-x py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-display text-3xl sm:text-5xl">Gym trainer jobs</h1>
          <p className="mt-2 text-muted">{total} open vacanc{total === 1 ? "y" : "ies"} from gyms across India.</p>
        </div>
        <Link href="/signup?role=gym" className="btn-ghost btn-sm">Are you a gym? Post a job</Link>
      </div>
      <JobFilters v={sp} />
      <div className="mt-8 grid gap-3 lg:grid-cols-2">
        {items.length === 0 ? (
          <div className="lg:col-span-2">
            <Empty title="No jobs match right now" text="New vacancies are posted every day. Create your trainer profile so gyms can find you too." href="/signup?role=trainer" cta="Create trainer profile" />
          </div>
        ) : (
          items.map((j) => <JobCard key={j.id} j={j} />)
        )}
      </div>
      <Pagination page={page} pages={pages} base="/jobs" params={sp} />
    </div>
  );
}
