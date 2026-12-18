"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser, requireTrainer } from "@/lib/auth";
import { slugify, randomSuffix } from "@/lib/slug";
import { computeBmi } from "@/lib/format";
import { locationSlugs } from "@/lib/india";
import { saveImage } from "@/lib/storage";
import { trainerCanGoLive } from "@/lib/access";
import type { FormState } from "./auth";

const list = (fd: FormData, key: string) =>
  fd.getAll(key).map(String).map((s) => s.trim()).filter(Boolean).slice(0, 25);
const num = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").trim());
  return String(v ?? "").trim() === "" || Number.isNaN(n) ? null : n;
};
const str = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

function nextUrl(fd: FormData, step: number) {
  return fd.get("mode") === "edit" ? `/trainer/profile?tab=${step}&saved=1` : `/trainer/onboarding?step=${step + 1}`;
}

const basicSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], { message: "Select gender" }),
  dateOfBirth: z.string().optional(),
  headline: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  experienceYears: z.coerce.number().int().min(0).max(50),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"),
  whatsapp: z.string().trim().optional(),
  contactEmail: z.string().trim().email("Enter a valid email").or(z.literal("")),
  instagram: z.string().trim().max(60).optional(),
});

export async function saveTrainerBasics(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("TRAINER");
  const p = basicSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const dob = d.dateOfBirth ? new Date(d.dateOfBirth) : null;
  const data = {
    fullName: d.fullName,
    gender: d.gender,
    dateOfBirth: dob && !Number.isNaN(dob.getTime()) ? dob : null,
    headline: d.headline || null,
    bio: d.bio || null,
    experienceYears: d.experienceYears,
    phone: d.phone,
    whatsapp: d.whatsapp || d.phone,
    contactEmail: d.contactEmail || user.email,
    instagram: d.instagram?.replace(/^@/, "") || null,
    languages: list(fd, "languages"),
  };
  if (user.trainer) {
    await db.trainerProfile.update({ where: { id: user.trainer.id }, data: { ...data, onboardingStep: Math.max(user.trainer.onboardingStep, 2) } });
  } else {
    await db.trainerProfile.create({
      data: { ...data, userId: user.id, slug: `${slugify(d.fullName)}-${randomSuffix()}`, onboardingStep: 2 },
    });
  }
  revalidatePath("/trainer");
  redirect(nextUrl(fd, 1));
}

export async function saveTrainerLocation(_: FormState, fd: FormData): Promise<FormState> {
  const { trainer } = await requireTrainer();
  const state = str(fd.get("state"));
  const city = str(fd.get("city"));
  const area = str(fd.get("area"));
  if (!state || !city) return { error: "Select your state and city" };
  if (!area) return { error: "Enter your area / locality so nearby gyms can find you" };
  const pincode = str(fd.get("pincode"));
  if (pincode && !/^\d{6}$/.test(pincode)) return { error: "Pincode must be 6 digits" };
  await db.trainerProfile.update({
    where: { id: trainer.id },
    data: {
      country: str(fd.get("country")) ?? "India",
      state,
      city,
      area,
      pincode,
      ...locationSlugs(state, city, area),
      onboardingStep: Math.max(trainer.onboardingStep, 3),
    },
  });
  revalidatePath("/trainer");
  redirect(nextUrl(fd, 2));
}

export async function saveTrainerBody(_: FormState, fd: FormData): Promise<FormState> {
  const { trainer } = await requireTrainer();
  const heightCm = num(fd.get("heightCm"));
  const weightKg = num(fd.get("weightKg"));
  if (!heightCm || heightCm < 120 || heightCm > 230) return { error: "Enter height in cm (120 – 230)" };
  if (!weightKg || weightKg < 35 || weightKg > 200) return { error: "Enter weight in kg (35 – 200)" };
  await db.trainerProfile.update({
    where: { id: trainer.id },
    data: {
      heightCm,
      weightKg,
      bmi: computeBmi(heightCm, weightKg),
      bodyFatPct: num(fd.get("bodyFatPct")),
      chestIn: num(fd.get("chestIn")),
      waistIn: num(fd.get("waistIn")),
      bicepsIn: num(fd.get("bicepsIn")),
      onboardingStep: Math.max(trainer.onboardingStep, 4),
    },
  });
  revalidatePath("/trainer");
  redirect(nextUrl(fd, 3));
}

export async function saveTrainerSkills(_: FormState, fd: FormData): Promise<FormState> {
  const { trainer } = await requireTrainer();
  const specializations = list(fd, "specializations");
  if (specializations.length === 0) return { error: "Pick at least one specialization" };
  const extraCerts = String(fd.get("otherCerts") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const type = str(fd.get("preferredType"));
  await db.trainerProfile.update({
    where: { id: trainer.id },
    data: {
      specializations,
      certifications: [...new Set([...list(fd, "certifications"), ...extraCerts])].slice(0, 20),
      preferredType: type && ["FULL_TIME", "PART_TIME", "FREELANCE", "CONTRACT"].includes(type) ? (type as "FULL_TIME") : null,
      expectedSalaryMin: num(fd.get("expectedSalaryMin")),
      expectedSalaryMax: num(fd.get("expectedSalaryMax")),
      onboardingStep: Math.max(trainer.onboardingStep, 5),
    },
  });
  revalidatePath("/trainer");
  redirect(nextUrl(fd, 4));
}

export async function saveTrainerPhotos(_: FormState, fd: FormData): Promise<FormState> {
  const { trainer } = await requireTrainer();
  try {
    const profile = fd.get("profilePhoto");
    let profilePhoto = trainer.profilePhoto;
    if (profile instanceof File && profile.size > 0) profilePhoto = await saveImage(profile, "trainers", 800);

    const existing = await db.trainerPhoto.count({ where: { trainerId: trainer.id } });
    const files = fd.getAll("physique").filter((f): f is File => f instanceof File && f.size > 0);
    if (existing + files.length > 8) return { error: "You can have up to 8 physique photos" };
    for (const [i, f] of files.entries()) {
      const url = await saveImage(f, "trainers");
      await db.trainerPhoto.create({ data: { trainerId: trainer.id, url, order: existing + i } });
    }

    if (!profilePhoto) return { error: "Upload a clear profile photo" };
    const total = existing + files.length;
    if (total === 0) return { error: "Upload at least one physique photo" };

    const finishing = fd.get("mode") !== "edit" && !trainer.onboardingComplete;
    await db.trainerProfile.update({
      where: { id: trainer.id },
      data: {
        profilePhoto,
        ...(finishing
          ? {
              onboardingComplete: true,
              onboardingStep: 6,
              slug: `${slugify([trainer.fullName, "fitness-trainer", trainer.city].filter(Boolean).join(" "))}-${randomSuffix(4)}`,
            }
          : {}),
      },
    });
    revalidatePath("/trainer");
    revalidatePath("/trainers");
    if (fd.get("mode") === "edit") return { ok: "Photos saved" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload failed" };
  }
  redirect("/trainer?welcome=1");
}

export async function deleteTrainerPhoto(fd: FormData) {
  const { trainer } = await requireTrainer();
  await db.trainerPhoto.deleteMany({ where: { id: String(fd.get("id")), trainerId: trainer.id } });
  revalidatePath("/trainer/profile");
}

export async function toggleOpenToWork(fd: FormData) {
  const { trainer } = await requireTrainer();
  const on = fd.get("on") === "1";
  if (on && !(await trainerCanGoLive(trainer))) redirect("/trainer/premium?reason=open-to-work");
  await db.trainerProfile.update({ where: { id: trainer.id }, data: { openToWork: on } });
  revalidatePath("/trainer");
  revalidatePath(`/trainers/${trainer.slug}`);
}

export async function applyToJob(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("TRAINER");
  const trainer = user.trainer;
  const jobId = String(fd.get("jobId"));
  const job = await db.job.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "ACTIVE") return { error: "This job is no longer accepting applications" };
  if (!trainer?.onboardingComplete) redirect("/trainer/onboarding");
  if (!(await trainerCanGoLive(trainer))) redirect(`/trainer/premium?reason=apply&job=${job.slug}`);
  try {
    await db.application.create({
      data: { jobId, trainerId: trainer.id, coverNote: String(fd.get("coverNote") || "").slice(0, 1000) || null },
    });
  } catch {
    return { error: "You have already applied to this job" };
  }
  revalidatePath(`/jobs/${job.slug}`);
  revalidatePath("/trainer/applications");
  return { ok: "Applied! The gym can now see your full profile and contact details." };
}

export async function withdrawApplication(fd: FormData) {
  const { trainer } = await requireTrainer();
  await db.application.deleteMany({ where: { id: String(fd.get("id")), trainerId: trainer.id, status: "APPLIED" } });
  revalidatePath("/trainer/applications");
}
