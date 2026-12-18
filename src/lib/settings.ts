import "server-only";
import { cache } from "react";
import { db } from "./db";

export type PricingSettings = {
  pricingEnabled: boolean;
  trainerPremiumPrice: number; // rupees per month
  jobPostPrice: number; // rupees per post
  premiumDays: number;
  jobPostDays: number;
};

export const DEFAULT_SETTINGS: PricingSettings = {
  pricingEnabled: false,
  trainerPremiumPrice: 599,
  jobPostPrice: 1199,
  premiumDays: 30,
  jobPostDays: 30,
};

export const getSettings = cache(async (): Promise<PricingSettings> => {
  let rows: { key: string; value: string }[] = [];
  try {
    rows = await db.setting.findMany();
  } catch (e) {
    // DB unreachable (e.g. during a build without DB access): fall back to defaults.
    console.error("getSettings failed, using defaults", e instanceof Error ? e.message : e);
  }
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    pricingEnabled: map.pricingEnabled ? map.pricingEnabled === "true" : DEFAULT_SETTINGS.pricingEnabled,
    trainerPremiumPrice: Number(map.trainerPremiumPrice ?? DEFAULT_SETTINGS.trainerPremiumPrice),
    jobPostPrice: Number(map.jobPostPrice ?? DEFAULT_SETTINGS.jobPostPrice),
    premiumDays: Number(map.premiumDays ?? DEFAULT_SETTINGS.premiumDays),
    jobPostDays: Number(map.jobPostDays ?? DEFAULT_SETTINGS.jobPostDays),
  };
});

export async function saveSettings(s: PricingSettings) {
  const entries = Object.entries(s).map(([key, value]) => ({ key, value: String(value) }));
  await db.$transaction(
    entries.map((e) => db.setting.upsert({ where: { key: e.key }, update: { value: e.value }, create: e }))
  );
}
