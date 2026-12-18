import "server-only";
import crypto from "node:crypto";
import type { OtpPurpose } from "@prisma/client";
import { db } from "./db";
import { otpTestMode, sendOtpSms } from "./sms";

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * 60 * 1000;
export const RESEND_AFTER_S = 30;
const MAX_PER_PHONE_PER_HOUR = 5;
const MAX_PER_IP_PER_HOUR = 20;
const MAX_ATTEMPTS = 5;

export const PHONE_RE = /^[6-9]\d{9}$/;

/** Accepts "+91 98765 43210", "098765-43210" etc. and returns the 10 digit number. */
export function normalizePhone(raw: string): string {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

function hashCode(phone: string, code: string) {
  return crypto.createHmac("sha256", process.env.AUTH_SECRET || "dev-secret").update(`${phone}:${code}`).digest("hex");
}

export type SendResult = { ok: true; testCode?: string } | { ok: false; error: string; retryIn?: number };

export async function issueOtp(phone: string, purpose: OtpPurpose, ip?: string | null): Promise<SendResult> {
  const hourAgo = new Date(Date.now() - 3600_000);
  const recent = await db.otpCode.findMany({
    where: { phone, createdAt: { gte: hourAgo } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (recent[0]) {
    const wait = RESEND_AFTER_S - Math.floor((Date.now() - recent[0].createdAt.getTime()) / 1000);
    if (wait > 0) return { ok: false, error: `Please wait ${wait}s before asking for a new OTP.`, retryIn: wait };
  }
  if (recent.length >= MAX_PER_PHONE_PER_HOUR) return { ok: false, error: "Too many OTP requests. Try again in an hour." };
  if (ip && (await db.otpCode.count({ where: { ip, createdAt: { gte: hourAgo } } })) >= MAX_PER_IP_PER_HOUR)
    return { ok: false, error: "Too many OTP requests. Try again later." };

  const code = String(crypto.randomInt(0, 10 ** OTP_LENGTH)).padStart(OTP_LENGTH, "0");
  // Only the latest code for this phone + purpose stays valid.
  await db.otpCode.updateMany({ where: { phone, purpose, consumedAt: null }, data: { consumedAt: new Date() } });
  await db.otpCode.create({ data: { phone, purpose, ip: ip ?? null, codeHash: hashCode(phone, code), expiresAt: new Date(Date.now() + OTP_TTL_MS) } });

  try {
    await sendOtpSms(phone, code);
  } catch (e) {
    console.error("[otp] send failed", e);
    return { ok: false, error: "Could not send the OTP right now. Please try again." };
  }
  return otpTestMode() ? { ok: true, testCode: code } : { ok: true };
}

/** Checks the code and marks it used. Returns an error message, or null when the code is right. */
export async function checkOtp(phone: string, purpose: OtpPurpose, code: string): Promise<string | null> {
  const clean = String(code || "").replace(/\D/g, "");
  if (clean.length !== OTP_LENGTH) return "Enter the 6 digit OTP";
  const otp = await db.otpCode.findFirst({ where: { phone, purpose, consumedAt: null }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.expiresAt < new Date()) return "OTP expired. Please request a new one.";
  if (otp.attempts >= MAX_ATTEMPTS) return "Too many wrong attempts. Please request a new OTP.";
  const a = Buffer.from(otp.codeHash, "hex");
  const b = Buffer.from(hashCode(phone, clean), "hex");
  if (!crypto.timingSafeEqual(a, b)) {
    await db.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    const left = MAX_ATTEMPTS - otp.attempts - 1;
    return left > 0 ? `Wrong OTP. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many wrong attempts. Please request a new OTP.";
  }
  // Atomic consume so the same code can't be used twice.
  const used = await db.otpCode.updateMany({ where: { id: otp.id, consumedAt: null }, data: { consumedAt: new Date() } });
  return used.count === 1 ? null : "OTP already used. Please request a new one.";
}
