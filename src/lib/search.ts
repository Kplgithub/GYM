import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { activeJobWhere, expireOldJobs, publicTrainerWhere } from "./access";
import { slugify } from "./slug";

export const PAGE_SIZE = 24;

export type TrainerFilters = {
  state?: string;
  city?: string;
  area?: string;
  spec?: string;
  gender?: string;
  exp?: string;
  open?: string;
  q?: string;
  page?: string;
};

export const trainerCardSelect = {
  id: true,
  slug: true,
  fullName: true,
  headline: true,
  profilePhoto: true,
  city: true,
  area: true,
  state: true,
  experienceYears: true,
  heightCm: true,
  weightKg: true,
  bmi: true,
  specializations: true,
  openToWork: true,
  isVerified: true,
} satisfies Prisma.TrainerProfileSelect;

export async function searchTrainers(f: TrainerFilters) {
  const page = Math.max(Number(f.page) || 1, 1);
  const where: Prisma.TrainerProfileWhereInput = {
    ...(await publicTrainerWhere()),
    ...(f.state ? { stateSlug: slugify(f.state) } : {}),
    ...(f.city ? { citySlug: slugify(f.city) } : {}),
    ...(f.area ? { areaSlug: slugify(f.area) } : {}),
    ...(f.spec ? { specializations: { has: f.spec } } : {}),
    ...(f.gender === "MALE" || f.gender === "FEMALE" ? { gender: f.gender } : {}),
    ...(Number(f.exp) > 0 ? { experienceYears: { gte: Number(f.exp) } } : {}),
    // Gyms only ever see trainers who are open to work.
    openToWork: true,
    ...(f.q ? { OR: [{ fullName: { contains: f.q, mode: "insensitive" } }, { headline: { contains: f.q, mode: "insensitive" } }] } : {}),
  };
  const [items, total] = await Promise.all([
    db.trainerProfile.findMany({
      where,
      select: trainerCardSelect,
      orderBy: [{ isVerified: "desc" }, { updatedAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.trainerProfile.count({ where }),
  ]);
  return { items, total, page, pages: Math.max(Math.ceil(total / PAGE_SIZE), 1) };
}

export type JobFilters = { state?: string; city?: string; area?: string; role?: string; type?: string; q?: string; page?: string };

export const jobCardInclude = { gym: { select: { name: true, logo: true, isVerified: true, slug: true } } } satisfies Prisma.JobInclude;

export async function searchJobs(f: JobFilters) {
  await expireOldJobs();
  const page = Math.max(Number(f.page) || 1, 1);
  const where: Prisma.JobWhereInput = {
    ...activeJobWhere(),
    ...(f.state ? { stateSlug: slugify(f.state) } : {}),
    ...(f.city ? { citySlug: slugify(f.city) } : {}),
    ...(f.area ? { areaSlug: slugify(f.area) } : {}),
    ...(f.role ? { roleType: f.role } : {}),
    ...(f.type ? { employmentType: f.type as "FULL_TIME" } : {}),
    ...(f.q
      ? { AND: [{ OR: [{ title: { contains: f.q, mode: "insensitive" } }, { gym: { name: { contains: f.q, mode: "insensitive" } } }] }] }
      : {}),
  };
  const [items, total] = await Promise.all([
    db.job.findMany({ where, include: jobCardInclude, orderBy: { publishedAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.job.count({ where }),
  ]);
  return { items, total, page, pages: Math.max(Math.ceil(total / PAGE_SIZE), 1) };
}

/** Distinct areas with listings inside a city — used for internal links on SEO pages. */
export async function areasInCity(kind: "trainers" | "jobs", stateSlug: string, citySlug: string) {
  const rows =
    kind === "trainers"
      ? await db.trainerProfile.groupBy({
          by: ["area", "areaSlug"],
          where: { ...(await publicTrainerWhere()), stateSlug, citySlug, areaSlug: { not: null } },
          _count: true,
          orderBy: { _count: { area: "desc" } },
          take: 40,
        })
      : await db.job.groupBy({
          by: ["area", "areaSlug"],
          where: { ...activeJobWhere(), stateSlug, citySlug, areaSlug: { not: null } },
          _count: true,
          orderBy: { _count: { area: "desc" } },
          take: 40,
        });
  return rows.filter((r) => r.areaSlug).map((r) => ({ name: r.area!, slug: r.areaSlug!, count: r._count }));
}
