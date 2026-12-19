import "server-only";
import { db } from "./db";
import { isPremium } from "./access";

/**
 * A gym marked this trainer as hired: the trainer leaves "open to work" and their premium plan ends.
 * To be open to work again they need a new premium plan (when pricing is on).
 */
export async function markTrainerHired(gymId: string, trainerId: string) {
  const t = await db.trainerProfile.findUnique({ where: { id: trainerId }, select: { premiumUntil: true } });
  if (!t) return;
  const now = new Date();
  await db.trainerProfile.update({
    where: { id: trainerId },
    data: { openToWork: false, hiredAt: now, hiredByGymId: gymId, ...(isPremium(t) ? { premiumUntil: now } : {}) },
  });
}
