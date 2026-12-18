"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { endSession, startSession, verifyPassword } from "@/lib/auth";
import { checkOtp, issueOtp, normalizePhone, PHONE_RE } from "@/lib/otp";

export type FormState = { error?: string; ok?: string } | undefined;

const signupSchema = z.object({
  role: z.enum(["TRAINER", "GYM"]),
  name: z.string().trim().min(2, "Enter your name"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  phone: z.string().transform(normalizePhone).pipe(z.string().regex(PHONE_RE, "Enter a valid 10 digit mobile number")),
  otp: z.string().trim(),
});

export type OtpState = { error?: string; sent?: boolean; phone?: string; testCode?: string; retryIn?: number } | undefined;

async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "").trim() || null;
}

/** Step 1 of login / signup: validate the mobile number and send an OTP by SMS. */
export async function sendOtpAction(purpose: "LOGIN" | "SIGNUP", rawPhone: string): Promise<OtpState> {
  const phone = normalizePhone(rawPhone);
  if (!PHONE_RE.test(phone)) return { error: "Enter a valid 10 digit mobile number" };
  const user = await db.user.findUnique({ where: { phone }, select: { role: true, isBlocked: true } });
  if (purpose === "LOGIN") {
    if (!user || user.role === "ADMIN") return { error: "No account with this mobile number. Please sign up first." };
    if (user.isBlocked) return { error: "This account has been suspended. Contact support." };
  } else if (user) {
    return { error: "This mobile number is already registered. Please log in." };
  }
  const r = await issueOtp(phone, purpose, await clientIp());
  if (!r.ok) return { error: r.error, retryIn: r.retryIn, sent: !!r.retryIn, phone };
  return { sent: true, phone, testCode: r.testCode };
}

export async function signupAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (await db.user.findUnique({ where: { phone: d.phone } })) return { error: "This mobile number is already registered. Please log in." };
  if (d.email && (await db.user.findUnique({ where: { email: d.email } }))) return { error: "An account with this email already exists." };
  const bad = await checkOtp(d.phone, "SIGNUP", d.otp);
  if (bad) return { error: bad };
  const user = await db.user.create({
    data: { role: d.role, name: d.name, email: d.email ?? null, phone: d.phone, phoneVerifiedAt: new Date() },
  });
  await startSession(user.id, user.role);
  redirect(d.role === "TRAINER" ? "/trainer/onboarding" : "/gym/onboarding");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const phone = normalizePhone(String(fd.get("phone") || ""));
  if (!PHONE_RE.test(phone)) return { error: "Enter a valid 10 digit mobile number" };
  const user = await db.user.findUnique({ where: { phone } });
  if (!user || user.role === "ADMIN") return { error: "No account with this mobile number. Please sign up first." };
  if (user.isBlocked) return { error: "This account has been suspended. Contact support." };
  const bad = await checkOtp(phone, "LOGIN", String(fd.get("otp") || ""));
  if (bad) return { error: bad };
  if (!user.phoneVerifiedAt) await db.user.update({ where: { id: user.id }, data: { phoneVerifiedAt: new Date() } });
  await startSession(user.id, user.role);
  const next = String(fd.get("next") || "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

export async function logoutAction() {
  await endSession();
  redirect("/");
}

export async function adminLoginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.role !== "ADMIN" || !user.passwordHash || !(await verifyPassword(password, user.passwordHash)))
    return { error: "Wrong email or password" };
  await startSession(user.id, "ADMIN");
  redirect("/admin");
}

export async function adminLogoutAction() {
  await endSession(true);
  redirect("/admin/login");
}
