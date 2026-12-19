import type { Metadata } from "next";
import { requireGym } from "@/lib/auth";
import { searchTrainers, type TrainerFilters as F } from "@/lib/search";
import { TrainerFilters } from "@/components/Filters";
import { TrainerCard } from "@/components/Cards";
import { Pagination } from "@/components/Pagination";
import { Empty } from "@/components/Empty";
import { PortalTitle } from "@/components/portal/PortalTitle";

export const metadata: Metadata = { title: "Find trainers", robots: { index: false } };

type SP = Promise<F>;

export default async function TrainersPage({ searchParams }: { searchParams: SP }) {
  const { gym } = await requireGym("/trainers");
  const sp = await searchParams;
  // First visit: start with trainers in the gym's own city.
  const v = Object.keys(sp).length === 0 && gym.city ? { city: gym.city } : sp;
  const { items, page, pages } = await searchTrainers(v);
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <PortalTitle title="Trainers open to work" sub="Only trainers who are available right now are listed. Open a profile to message them." />
      <TrainerFilters v={v} />
      <div className="mt-6">
        {items.length === 0 ? (
          <Empty title="No open-to-work trainers match" text="Try a nearby city or remove some filters." href="/trainers?all=1" cta="Show all cities" />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {items.map((t, i) => <TrainerCard key={t.id} t={t} priority={i < 4} />)}
          </div>
        )}
      </div>
      <Pagination page={page} pages={pages} base="/trainers" params={v} />
    </div>
  );
}
