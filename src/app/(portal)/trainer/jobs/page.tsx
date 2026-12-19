import type { Metadata } from "next";
import { requireTrainer } from "@/lib/auth";
import { nearbyJobs, cityCoords } from "@/lib/nearby";
import { parseLatLng } from "@/lib/geo";
import { JobFilters } from "@/components/Filters";
import { JobCard } from "@/components/Cards";
import { Pagination } from "@/components/Pagination";
import { Empty } from "@/components/Empty";
import { NearMe } from "@/components/NearMe";
import { PortalTitle } from "@/components/portal/PortalTitle";

export const metadata: Metadata = { title: "Gym jobs near you", robots: { index: false } };

type SP = Promise<Record<string, string | undefined>>;

export default async function TrainerJobs({ searchParams }: { searchParams: SP }) {
  const { trainer } = await requireTrainer("/trainer/jobs");
  const sp = await searchParams;
  const here = parseLatLng(sp.lat, sp.lng);
  const origin = here ?? cityCoords(trainer.citySlug);
  const { items, page, pages } = await nearbyJobs(sp, origin);
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <PortalTitle title="Gym jobs" sub="Jobs posted by gyms. The nearest ones show first." />
      <div className="space-y-4">
        <NearMe fallback={here ? null : trainer.city} />
        <JobFilters v={sp} action="/trainer/jobs" />
      </div>
      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        {items.length === 0 ? (
          <div className="lg:col-span-2"><Empty title="No jobs match right now" text="New vacancies are posted every day. Try removing a filter." href="/trainer/jobs" cta="Clear filters" /></div>
        ) : (
          items.map((j) => <JobCard key={j.id} j={j} distance={j.distance} />)
        )}
      </div>
      <Pagination page={page} pages={pages} base="/trainer/jobs" params={sp} />
    </div>
  );
}
