"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { hashPassword, requireAdmin, verifyPassword } from "@/lib/auth";
import { saveSettings } from "@/lib/settings";
import type { FormState } from "./auth";

const id = (fd: FormData) => String(fd.get("id"));
const done = () => revalidatePath("/", "layout");

export async function adminTrainerAction(fd: FormData) {
  await requireAdmin();
  const t = await db.trainerProfile.findUnique({ where: { id: id(fd) } });
  if (!t) return;
  switch (fd.get("op")) {
    case "verify":
      await db.trainerProfile.update({ where: { id: t.id }, data: { isVerified: !t.isVerified } });
      break;
    case "hide":
      await db.trainerProfile.update({ where: { id: t.id }, data: { isHidden: !t.isHidden } });
      break;
    case "premium": {
      const days = Number(fd.get("days") || 30);
      const base = t.premiumUntil && t.premiumUntil > new Date() ? t.premiumUntil.getTime() : Date.now();
      await db.trainerProfile.update({ where: { id: t.id }, data: { premiumUntil: new Date(base + days * 86400000) } });
      break;
    }
    case "unpremium":
      await db.trainerProfile.update({ where: { id: t.id }, data: { premiumUntil: null } });
      break;
  }
  done();
}

export async function adminGymAction(fd: FormData) {
  await requireAdmin();
  const g = await db.gymProfile.findUnique({ where: { id: id(fd) } });
  if (!g) return;
  if (fd.get("op") === "verify") await db.gymProfile.update({ where: { id: g.id }, data: { isVerified: !g.isVerified } });
  if (fd.get("op") === "hide") await db.gymProfile.update({ where: { id: g.id }, data: { isHidden: !g.isHidden } });
  done();
}

export async function adminUserBlock(fd: FormData) {
  await requireAdmin();
  const u = await db.user.findUnique({ where: { id: id(fd) } });
  if (!u || u.role === "ADMIN") return;
  await db.user.update({ where: { id: u.id }, data: { isBlocked: !u.isBlocked } });
  done();
}

export async function adminJobAction(fd: FormData) {
  await requireAdmin();
  const j = await db.job.findUnique({ where: { id: id(fd) } });
  if (!j) return;
  const op = fd.get("op");
  if (op === "activate") {
    const now = new Date();
    await db.job.update({ where: { id: j.id }, data: { status: "ACTIVE", publishedAt: j.publishedAt ?? now, expiresAt: new Date(now.getTime() + 30 * 86400000) } });
  }
  if (op === "close") await db.job.update({ where: { id: j.id }, data: { status: "CLOSED" } });
  if (op === "delete") await db.job.delete({ where: { id: j.id } });
  done();
}

export async function saveSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const n = (k: string, min: number) => Math.max(Math.round(Number(fd.get(k)) || 0), min);
  await saveSettings({
    pricingEnabled: fd.get("pricingEnabled") === "on",
    trainerPremiumPrice: n("trainerPremiumPrice", 1),
    jobPostPrice: n("jobPostPrice", 1),
    premiumDays: n("premiumDays", 1),
    jobPostDays: n("jobPostDays", 1),
  });
  done();
  return { ok: "Settings saved. The site is updated." };
}

export async function changeAdminPassword(_: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const current = String(fd.get("current") || "");
  const next = String(fd.get("next") || "");
  if (!admin.passwordHash || !(await verifyPassword(current, admin.passwordHash))) return { error: "Current password is wrong" };
  if (next.length < 10) return { error: "New password must be at least 10 characters" };
  await db.user.update({ where: { id: admin.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: "Password changed" };
}
