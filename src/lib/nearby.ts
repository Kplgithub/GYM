import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { activeJobWhere, expireOldJobs } from "./access";
import { cityCoords, formatKm, placeCoords, sortByDistance, type LatLng } from "./geo";
import { slugify } from "./slug";

const PER_PAGE = 24;
const MAX_SCAN = 600;

export type NearbyJobFilters = { q?: string; role?: string; type?: string; state?: string; city?: string; page?: string };

/** Active jobs, nearest to `origin` first. */
export async function nearbyJobs(f: NearbyJobFilters, origin: LatLng | null) {
  await expireOldJobs();
  const where: Prisma.JobWhereInput = {
    ...activeJobWhere(),
    ...(f.state ? { stateSlug: slugify(f.state) } : {}),
    ...(f.city ? { citySlug: slugify(f.city) } : {}),
    ...(f.role ? { roleType: f.role } : {}),
    ...(f.type ? { employmentType: f.type as "FULL_TIME" } : {}),
    ...(f.q ? { OR: [{ title: { contains: f.q, mode: "insensitive" } }, { gym: { name: { contains: f.q, mode: "insensitive" } } }] } : {}),
  };
  const rows = await db.job.findMany({
    where,
    include: { gym: { select: { name: true, logo: true, isVerified: true, slug: true, lat: true, lng: true, citySlug: true } } },
    orderBy: { publishedAt: "desc" },
    take: MAX_SCAN,
  });
  const sorted = sortByDistance(rows, (j) => placeCoords({ lat: j.gym.lat, lng: j.gym.lng, citySlug: j.gym.citySlug ?? j.citySlug }), origin);
  return paginate(sorted, f.page);
}

export type NearbyGymFilters = { q?: string; state?: string; city?: string; hiring?: string; page?: string };

/** All gyms (registered and visible), nearest first. */
export async function nearbyGyms(f: NearbyGymFilters, origin: LatLng | null) {
  const now = new Date();
  const jobFilter: Prisma.JobWhereInput = { status: "ACTIVE", OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] };
  const where: Prisma.GymProfileWhereInput = {
    onboardingComplete: true,
    isHidden: false,
    user: { isBlocked: false },
    ...(f.state ? { stateSlug: slugify(f.state) } : {}),
    ...(f.city ? { citySlug: slugify(f.city) } : {}),
    ...(f.q ? { name: { contains: f.q, mode: "insensitive" } } : {}),
    ...(f.hiring === "1" ? { jobs: { some: jobFilter } } : {}),
  };
  const rows = await db.gymProfile.findMany({
    where,
    select: { id: true, slug: true, name: true, logo: true, coverPhoto: true, area: true, city: true, citySlug: true, isVerified: true, facilities: true, lat: true, lng: true, _count: { select: { jobs: { where: jobFilter } } } },
    orderBy: [{ isVerified: "desc" }, { updatedAt: "desc" }],
    take: MAX_SCAN,
  });
  const sorted = sortByDistance(rows, (g) => placeCoords(g), origin);
  return paginate(sorted, f.page);
}

function paginate<T extends { km: number | null }>(all: T[], pageStr?: string) {
  const pages = Math.max(Math.ceil(all.length / PER_PAGE), 1);
  const page = Math.min(Math.max(Number(pageStr) || 1, 1), pages);
  const items = all.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((x) => ({ ...x, distance: x.km != null ? formatKm(x.km) : undefined }));
  return { items, page, pages };
}

export { cityCoords };
