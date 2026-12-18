import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fulfilPayment } from "@/lib/payments";
import { verifyWebhook } from "@/lib/razorpay";

/** Razorpay webhook (payment.captured / order.paid) — a safety net if the browser closes before verify. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  const evt = JSON.parse(raw);
  const entity = evt?.payload?.payment?.entity;
  if (entity?.order_id && (evt.event === "payment.captured" || evt.event === "order.paid")) {
    const p = await db.payment.findUnique({ where: { razorpayOrderId: entity.order_id } });
    if (p) await fulfilPayment(p.id, entity.id);
  }
  return NextResponse.json({ ok: true });
}
