import "server-only";
import { db } from "./db";

/** Marks a payment as paid and grants what it bought. Idempotent. */
export async function fulfilPayment(paymentId: string, razorpayPaymentId?: string) {
  return db.$transaction(async (tx) => {
    const p = await tx.payment.findUnique({ where: { id: paymentId } });
    if (!p) throw new Error("Payment not found");
    if (p.status === "PAID") return p;

    const paid = await tx.payment.update({
      where: { id: p.id },
      data: { status: "PAID", razorpayPaymentId: razorpayPaymentId ?? p.razorpayPaymentId },
    });
    const ms = p.periodDays * 24 * 3600 * 1000;

    if (p.purpose === "TRAINER_PREMIUM") {
      const t = await tx.trainerProfile.findUnique({ where: { userId: p.userId } });
      if (t) {
        const base = t.premiumUntil && t.premiumUntil > new Date() ? t.premiumUntil.getTime() : Date.now();
        await tx.trainerProfile.update({ where: { id: t.id }, data: { premiumUntil: new Date(base + ms) } });
      }
    } else if (p.purpose === "JOB_POST" && p.jobId) {
      const now = new Date();
      await tx.job.update({
        where: { id: p.jobId },
        data: { status: "ACTIVE", isPaid: true, publishedAt: now, expiresAt: new Date(now.getTime() + ms) },
      });
    }
    return paid;
  });
}
