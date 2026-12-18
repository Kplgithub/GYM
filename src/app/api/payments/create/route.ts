import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { createOrder, mockPayments, razorpayConfigured, razorpayKeyId } from "@/lib/razorpay";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const { purpose, jobId } = (await req.json()) as { purpose: string; jobId?: string };
  const s = await getSettings();
  if (!s.pricingEnabled) return NextResponse.json({ error: "Payments are not required right now" }, { status: 400 });

  let amount: number;
  let periodDays: number;
  if (purpose === "TRAINER_PREMIUM") {
    if (user.role !== "TRAINER" || !user.trainer) return NextResponse.json({ error: "Only trainers can buy premium" }, { status: 403 });
    amount = s.trainerPremiumPrice;
    periodDays = s.premiumDays;
  } else if (purpose === "JOB_POST") {
    const job = jobId ? await db.job.findFirst({ where: { id: jobId, gym: { userId: user.id } } }) : null;
    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
    if (job.status === "ACTIVE") return NextResponse.json({ error: "This job is already live" }, { status: 400 });
    amount = s.jobPostPrice;
    periodDays = s.jobPostDays;
  } else {
    return NextResponse.json({ error: "Invalid purpose" }, { status: 400 });
  }

  if (!razorpayConfigured() && !mockPayments())
    return NextResponse.json({ error: "Payments are not configured yet. Please contact support." }, { status: 503 });

  const payment = await db.payment.create({
    data: { userId: user.id, purpose, amountPaise: amount * 100, jobId: purpose === "JOB_POST" ? jobId : null, periodDays },
  });

  if (mockPayments()) return NextResponse.json({ mode: "mock", paymentId: payment.id, amount });

  const order = await createOrder(payment.amountPaise, payment.id, { purpose, userId: user.id });
  await db.payment.update({ where: { id: payment.id }, data: { razorpayOrderId: order.id } });
  return NextResponse.json({
    mode: "razorpay",
    key: razorpayKeyId(),
    orderId: order.id,
    amount: payment.amountPaise,
    paymentId: payment.id,
    prefill: { name: user.name, email: user.email ?? "", contact: user.phone ?? "" },
  });
}
