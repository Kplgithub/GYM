"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireGym, requireUser } from "@/lib/auth";
import { gymCanSeeContacts } from "@/lib/access";
import { getSettings } from "@/lib/settings";
import { markTrainerHired } from "@/lib/hire";

export type MsgState = { error?: string; ok?: number } | undefined;

/** Gym starts (or re-opens) a chat with a trainer. */
export async function startConversation(fd: FormData) {
  const { gym } = await requireGym();
  const trainerId = String(fd.get("trainerId") || "");
  const t = await db.trainerProfile.findUnique({ where: { id: trainerId }, select: { id: true, openToWork: true, isHidden: true, onboardingComplete: true, slug: true } });
  if (!t) redirect("/trainers");
  const existing = await db.conversation.findUnique({ where: { gymId_trainerId: { gymId: gym.id, trainerId } } });
  if (existing) redirect(`/messages/${existing.id}`);
  const s = await getSettings();
  const applied = await db.application.findFirst({ where: { trainerId, job: { gymId: gym.id } }, include: { job: { select: { isPaid: true } } } });
  const allowed = (await gymCanSeeContacts(gym)) || (!!applied && (!s.pricingEnabled || applied.job.isPaid));
  if (!allowed) redirect("/gym/jobs/new?reason=message");
  if (!applied && (!t.openToWork || t.isHidden || !t.onboardingComplete)) redirect(`/trainers/${t.slug}`);
  const c = await db.conversation.create({ data: { gymId: gym.id, trainerId } });
  redirect(`/messages/${c.id}`);
}

export async function sendMessage(_: MsgState, fd: FormData): Promise<MsgState> {
  const user = await requireUser();
  const id = String(fd.get("conversationId") || "");
  const body = String(fd.get("body") || "").trim().slice(0, 2000);
  if (!body) return { error: "Type a message" };
  const fromGym = user.role === "GYM";
  const c = await db.conversation.findFirst({
    where: { id, ...(fromGym ? { gymId: user.gym?.id ?? "-" } : { trainerId: user.trainer?.id ?? "-" }) },
  });
  if (!c) return { error: "Chat not found" };
  const recent = await db.message.count({ where: { conversationId: id, fromGym, createdAt: { gt: new Date(Date.now() - 60_000) } } });
  if (recent >= 20) return { error: "You are sending messages too fast. Please wait a minute." };
  const now = new Date();
  await db.$transaction([
    db.message.create({ data: { conversationId: id, fromGym, body } }),
    db.conversation.update({ where: { id }, data: { lastMessageAt: now, ...(fromGym ? { gymReadAt: now } : { trainerReadAt: now }) } }),
  ]);
  revalidatePath(`/messages/${id}`);
  return { ok: Date.now() };
}

/** Gym marks a trainer as hired (from the profile or chat). */
export async function hireTrainer(fd: FormData) {
  const { gym } = await requireGym();
  const trainerId = String(fd.get("trainerId") || "");
  const ok =
    (await db.conversation.count({ where: { gymId: gym.id, trainerId } })) +
    (await db.application.count({ where: { trainerId, job: { gymId: gym.id } } }));
  const t = await db.trainerProfile.findUnique({ where: { id: trainerId }, select: { slug: true, openToWork: true } });
  if (!t || (!ok && !t.openToWork)) return;
  await markTrainerHired(gym.id, trainerId);
  await db.application.updateMany({ where: { trainerId, job: { gymId: gym.id }, status: { not: "HIRED" } }, data: { status: "HIRED" } });
  revalidatePath(`/trainers/${t.slug}`);
  revalidatePath("/trainers");
  revalidatePath("/messages");
}
