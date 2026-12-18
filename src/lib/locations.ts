import "server-only";
import { cache } from "react";
import { db } from "./db";
import { INDIA, POPULAR_CITIES, cityFromSlug, stateFromSlug } from "./india";
import { slugify } from "./slug";

export type ResolvedLocation = {
  state: string;
  stateSlug: string;
  city?: string;
  citySlug?: string;
  area?: string;
  areaSlug?: string;
};

/** Turns URL slugs into display names. Returns null for unknown places (→ 404). */
export const resolveLocation = cache(async (segs: string[]): Promise<ResolvedLocation | null> => {
  if (segs.length < 1 || segs.length > 3) return null;
  const [stateSlug, citySlug, areaSlug] = segs;
  const state = stateFromSlug(stateSlug);
  if (!state) return null;
  const loc: ResolvedLocation = { state, stateSlug };
  if (!citySlug) return loc;

  let city = cityFromSlug(state, citySlug);
  if (!city) {
    const row =
      (await db.job.findFirst({ where: { stateSlug, citySlug }, select: { city: true } })) ??
      (await db.trainerProfile.findFirst({ where: { stateSlug, citySlug, onboardingComplete: true }, select: { city: true } }));
    city = row?.city ?? null;
  }
  if (!city) return null;
  Object.assign(loc, { city, citySlug });
  if (!areaSlug) return loc;

  const row =
    (await db.job.findFirst({ where: { stateSlug, citySlug, areaSlug }, select: { area: true } })) ??
    (await db.trainerProfile.findFirst({ where: { stateSlug, citySlug, areaSlug, onboardingComplete: true }, select: { area: true } }));
  if (!row?.area) return null;
  return { ...loc, area: row.area, areaSlug };
});

export const placeName = (l: ResolvedLocation) => (l.area ? `${l.area}, ${l.city}` : l.city ?? l.state);

export const isPopular = (l: ResolvedLocation) =>
  !l.area && (!l.city || POPULAR_CITIES.some((p) => slugify(p.city) === l.citySlug) || (INDIA[l.state] ?? []).some((c) => slugify(c) === l.citySlug));

/** Cities in a state: the known list plus any city that has listings. */
export async function citiesInState(stateSlug: string, state: string) {
  const [jobCities, trainerCities] = await Promise.all([
    db.job.findMany({ where: { stateSlug, status: "ACTIVE" }, distinct: ["citySlug"], select: { city: true, citySlug: true } }),
    db.trainerProfile.findMany({ where: { stateSlug, onboardingComplete: true }, distinct: ["citySlug"], select: { city: true, citySlug: true } }),
  ]);
  const map = new Map<string, string>((INDIA[state] ?? []).map((c) => [slugify(c), c]));
  for (const r of [...jobCities, ...trainerCities]) if (r.citySlug && r.city && !map.has(r.citySlug)) map.set(r.citySlug, r.city);
  return [...map.entries()].map(([slug, name]) => ({ slug, name }));
}
