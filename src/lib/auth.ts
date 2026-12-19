import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cache } from "react";
import { db } from "./db";
import type { Role } from "@prisma/client";

const COOKIE = "gh_session";
const ADMIN_COOKIE = "gh_admin";
const ROLE_HINT = "gh_role";
const MAX_AGE = 60 * 60 * 24 * 30;

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters");
  return new TextEncoder().encode(secret);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

async function sign(payload: { uid: string; role: Role }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
}

async function read(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload as unknown as { uid: string; role: Role };
  } catch {
    return null;
  }
}

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

export async function startSession(uid: string, role: Role) {
  const jar = await cookies();
  jar.set(role === "ADMIN" ? ADMIN_COOKIE : COOKIE, await sign({ uid, role }), cookieOpts);
  // Non-sensitive hint so the static header can show "Dashboard" without making pages dynamic.
  if (role !== "ADMIN") jar.set(ROLE_HINT, role, { ...cookieOpts, httpOnly: false });
}

export async function endSession(admin = false) {
  const jar = await cookies();
  jar.delete(admin ? ADMIN_COOKIE : COOKIE);
  if (!admin) jar.delete(ROLE_HINT);
}

/** Current trainer / gym user (public site). */
export const getUser = cache(async () => {
  const jar = await cookies();
  const s = await read(jar.get(COOKIE)?.value);
  if (!s) return null;
  const user = await db.user.findUnique({
    where: { id: s.uid },
    include: { trainer: true, gym: true },
  });
  if (!user || user.isBlocked || user.role === "ADMIN") return null;
  return user;
});

/** Admin user (separate cookie, separate login). */
export const getAdmin = cache(async () => {
  const jar = await cookies();
  const s = await read(jar.get(ADMIN_COOKIE)?.value);
  if (!s || s.role !== "ADMIN") return null;
  const user = await db.user.findUnique({ where: { id: s.uid } });
  if (!user || user.role !== "ADMIN" || user.isBlocked) return null;
  return user;
});

export async function requireUser(role?: Role, next?: string) {
  const user = await getUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  if (role && user.role !== role) redirect("/dashboard");
  return user;
}

export async function requireTrainer(next?: string) {
  const user = await requireUser("TRAINER", next);
  if (!user.trainer) redirect("/trainer/onboarding");
  return { user, trainer: user.trainer };
}

export async function requireGym(next?: string) {
  const user = await requireUser("GYM", next);
  if (!user.gym) redirect("/gym/onboarding");
  return { user, gym: user.gym };
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
