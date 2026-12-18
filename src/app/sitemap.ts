import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { INDIA, STATES } from "@/lib/india";
import { slugify } from "@/lib/slug";
import { activeJobWhere, publicTrainerWhere } from "@/lib/access";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1, lastModified: now },
    { url: absoluteUrl("/jobs"), changeFrequency: "hourly", priority: 0.9, lastModified: now },
    { url: absoluteUrl("/trainers"), changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: absoluteUrl("/locations"), changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/pricing"), changeFrequency: "monthly", priority: 0.5 },
    ...["/about", "/contact", "/privacy", "/terms", "/refund-policy"].map((p) => ({ url: absoluteUrl(p), changeFrequency: "yearly" as const, priority: 0.3 })),
  ];

  for (const s of STATES) {
    const ss = slugify(s);
    entries.push({ url: absoluteUrl(`/gym-trainer-jobs/${ss}`), changeFrequency: "daily", priority: 0.7 });
    entries.push({ url: absoluteUrl(`/gym-trainers/${ss}`), changeFrequency: "daily", priority: 0.6 });
    for (const c of INDIA[s]) {
      entries.push({ url: absoluteUrl(`/gym-trainer-jobs/${ss}/${slugify(c)}`), changeFrequency: "daily", priority: 0.8 });
      entries.push({ url: absoluteUrl(`/gym-trainers/${ss}/${slugify(c)}`), changeFrequency: "daily", priority: 0.7 });
    }
  }

  const [jobs, trainers, gyms, jobAreas, trainerAreas] = await Promise.all([
    db.job.findMany({ where: activeJobWhere(), select: { slug: true, updatedAt: true }, take: 20000 }),
    db.trainerProfile.findMany({ where: await publicTrainerWhere(), select: { slug: true, updatedAt: true }, take: 20000 }),
    db.gymProfile.findMany({ where: { onboardingComplete: true, isHidden: false }, select: { slug: true, updatedAt: true }, take: 5000 }),
    db.job.groupBy({ by: ["stateSlug", "citySlug", "areaSlug"], where: { ...activeJobWhere(), areaSlug: { not: null } } }),
    db.trainerProfile.groupBy({ by: ["stateSlug", "citySlug", "areaSlug"], where: { ...(await publicTrainerWhere()), areaSlug: { not: null } } }),
  ]);

  const known = new Set(entries.map((e) => e.url));
  const add = (path: string, priority: number) => {
    const url = absoluteUrl(path);
    if (!known.has(url)) {
      known.add(url);
      entries.push({ url, changeFrequency: "daily", priority });
    }
  };
  for (const a of jobAreas) {
    add(`/gym-trainer-jobs/${a.stateSlug}/${a.citySlug}`, 0.7);
    add(`/gym-trainer-jobs/${a.stateSlug}/${a.citySlug}/${a.areaSlug}`, 0.6);
  }
  for (const a of trainerAreas) {
    if (!a.stateSlug || !a.citySlug) continue;
    add(`/gym-trainers/${a.stateSlug}/${a.citySlug}`, 0.6);
    add(`/gym-trainers/${a.stateSlug}/${a.citySlug}/${a.areaSlug}`, 0.5);
  }
  for (const j of jobs) entries.push({ url: absoluteUrl(`/jobs/${j.slug}`), lastModified: j.updatedAt, changeFrequency: "weekly", priority: 0.8 });
  for (const t of trainers) entries.push({ url: absoluteUrl(`/trainers/${t.slug}`), lastModified: t.updatedAt, changeFrequency: "weekly", priority: 0.6 });
  for (const g of gyms) entries.push({ url: absoluteUrl(`/gyms/${g.slug}`), lastModified: g.updatedAt, changeFrequency: "weekly", priority: 0.5 });
  return entries;
}
