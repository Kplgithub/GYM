"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { endSession, hashPassword, startSession, verifyPassword } from "@/lib/auth";

export type FormState = { error?: string; ok?: string } | undefined;

const signupSchema = z.object({
  role: z.enum(["TRAINER", "GYM"]),
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function signupAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const exists = await db.user.findUnique({ where: { email: d.email } });
  if (exists) return { error: "An account with this email already exists. Please log in." };
  const user = await db.user.create({
    data: { role: d.role, name: d.name, email: d.email, phone: d.phone, passwordHash: await hashPassword(d.password) },
  });
  await startSession(user.id, user.role);
  redirect(d.role === "TRAINER" ? "/trainer/onboarding" : "/gym/onboarding");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.role === "ADMIN" || !(await verifyPassword(password, user.passwordHash)))
    return { error: "Wrong email or password" };
  if (user.isBlocked) return { error: "This account has been suspended. Contact support." };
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
  if (!user || user.role !== "ADMIN" || !(await verifyPassword(password, user.passwordHash)))
    return { error: "Wrong email or password" };
  await startSession(user.id, "ADMIN");
  redirect("/admin");
}

export async function adminLogoutAction() {
  await endSession(true);
  redirect("/admin/login");
}
