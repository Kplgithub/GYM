import "server-only";
import type { GymProfile, Prisma, TrainerProfile } from "@prisma/client";
import { db } from "./db";
import { getSettings } from "./settings";

export const isPremium = (t: Pick<TrainerProfile, "premiumUntil">) =>
  !!t.premiumUntil && t.premiumUntil.getTime() > Date.now();

/** Can this trainer appear publicly and apply to jobs? */
export async function trainerCanGoLive(t: Pick<TrainerProfile, "premiumUntil">) {
  const s = await getSettings();
  return !s.pricingEnabled || isPremium(t);
}

/**
 * Prisma filter for trainers who show up in public search.
 * When pricing is ON only premium trainers are listed.
 */
export async function publicTrainerWhere(): Promise<Prisma.TrainerProfileWhereInput> {
  const s = await getSettings();
  return {
    onboardingComplete: true,
    isHidden: false,
    user: { isBlocked: false },
    ...(s.pricingEnabled ? { premiumUntil: { gt: new Date() } } : {}),
  };
}

/** Gyms can see trainer phone / email when pricing is OFF, or when they have an active paid job post. */
export async function gymCanSeeContacts(gym: Pick<GymProfile, "id"> | null | undefined) {
  if (!gym) return false;
  const s = await getSettings();
  if (!s.pricingEnabled) return true;
  const active = await db.job.count({
    where: { gymId: gym.id, status: "ACTIVE", isPaid: true, expiresAt: { gt: new Date() } },
  });
  return active > 0;
}

/** Expire jobs whose time is up. Cheap, called from listing pages. */
export async function expireOldJobs() {
  await db.job.updateMany({
    where: { status: "ACTIVE", expiresAt: { lt: new Date() } },
    data: { status: "EXPIRED" },
  });
}

export const activeJobWhere = (): Prisma.JobWhereInput => ({
  status: "ACTIVE",
  OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
  gym: { isHidden: false, user: { isBlocked: false } },
});
