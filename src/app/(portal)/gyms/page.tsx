import type { Metadata } from "next";
import Link from "next/link";
import { requireTrainer } from "@/lib/auth";
import { nearbyGyms, cityCoords } from "@/lib/nearby";
import { parseLatLng } from "@/lib/geo";
import { GymCard } from "@/components/Cards";
import { Pagination } from "@/components/Pagination";
import { Empty } from "@/components/Empty";
import { NearMe } from "@/components/NearMe";
import { PortalTitle } from "@/components/portal/PortalTitle";

export const metadata: Metadata = { title: "Gyms near you", robots: { index: false } };

type SP = Promise<Record<string, string | undefined>>;

export default async function GymsPage({ searchParams }: { searchParams: SP }) {
  const { trainer } = await requireTrainer("/gyms");
  const sp = await searchParams;
  const here = parseLatLng(sp.lat, sp.lng);
  const { items, page, pages } = await nearbyGyms(sp, here ?? cityCoords(trainer.citySlug));
  const tab = (label: string, on: boolean, hiring?: boolean) => {
    const q = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page" && k !== "hiring") as [string, string][]);
    if (hiring) q.set("hiring", "1");
    return <Link href={`/gyms?${q}`} className={on ? "chip-brand" : "chip hover:border-brand/50"}>{label}</Link>;
  };
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <PortalTitle title="Gyms" sub="Every gym on the platform. Open a gym to see its details and jobs." />
      <div className="space-y-4">
        <NearMe fallback={here ? null : trainer.city} />
        <form action="/gyms" className="card flex flex-wrap items-center gap-3 p-4">
          {sp.lat && <input type="hidden" name="lat" value={sp.lat} />}
          {sp.lng && <input type="hidden" name="lng" value={sp.lng} />}
          {sp.hiring && <input type="hidden" name="hiring" value={sp.hiring} />}
          <input className="input min-w-48 flex-1" name="q" defaultValue={sp.q} placeholder="Search gym name" />
          <input className="input w-40" name="city" defaultValue={sp.city} placeholder="City" />
          <button className="btn-primary btn-sm">Search</button>
        </form>
        <div className="flex gap-2">{tab("All gyms", sp.hiring !== "1")}{tab("Hiring now", sp.hiring === "1", true)}</div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3"><Empty title="No gyms found" text="Try another city or clear the search." href="/gyms" cta="Clear search" /></div>
        ) : (
          items.map((g) => <GymCard key={g.id} g={g} distance={g.distance} />)
        )}
      </div>
      <Pagination page={page} pages={pages} base="/gyms" params={sp} />
    </div>
  );
}
