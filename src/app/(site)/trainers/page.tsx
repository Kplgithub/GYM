import type { Metadata } from "next";
import { searchTrainers, type TrainerFilters as F } from "@/lib/search";
import { TrainerFilters } from "@/components/Filters";
import { TrainerCard } from "@/components/Cards";
import { Pagination } from "@/components/Pagination";
import { Empty } from "@/components/Empty";

type SP = Promise<F>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Object.entries(sp).some(([k, v]) => k !== "page" && v);
  return {
    title: "Hire Gym Trainers & Personal Trainers in India",
    description: "Browse verified gym trainers, personal trainers and fitness coaches near you. See physique, height, weight, BMI, experience and certifications.",
    alternates: { canonical: "/trainers" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function TrainersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { items, total, page, pages } = await searchTrainers(sp);
  return (
    <div className="container-x py-10">
      <h1 className="h-display text-3xl sm:text-5xl">Find gym trainers</h1>
      <p className="mb-6 mt-2 text-muted">{total} trainer{total === 1 ? "" : "s"} ready to work. Filter by city, area and specialization.</p>
      <TrainerFilters v={sp} />
      <div className="mt-8">
        {items.length === 0 ? (
          <Empty title="No trainers match these filters" text="Try a nearby city or remove some filters." href="/trainers" cta="Clear filters" />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {items.map((t, i) => <TrainerCard key={t.id} t={t} priority={i < 4} />)}
          </div>
        )}
      </div>
      <Pagination page={page} pages={pages} base="/trainers" params={sp} />
    </div>
  );
}
