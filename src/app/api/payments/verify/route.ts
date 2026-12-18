import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { fulfilPayment } from "@/lib/payments";
import { mockPayments, verifySignature } from "@/lib/razorpay";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const body = (await req.json()) as {
    paymentId: string;
    mock?: boolean;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };
  const payment = await db.payment.findFirst({ where: { id: body.paymentId, userId: user.id } });
  if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

  if (body.mock) {
    if (!mockPayments()) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    await fulfilPayment(payment.id, `mock_${Date.now()}`);
  } else {
    const ok =
      body.razorpay_order_id === payment.razorpayOrderId &&
      verifySignature(body.razorpay_order_id!, body.razorpay_payment_id!, body.razorpay_signature!);
    if (!ok) {
      await db.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }
    await fulfilPayment(payment.id, body.razorpay_payment_id);
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
