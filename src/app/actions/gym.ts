"use server";

import { markTrainerHired } from "@/lib/hire";
import { parseLatLng } from "@/lib/geo";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireGym, requireUser } from "@/lib/auth";
import { randomSuffix, slugify } from "@/lib/slug";
import { locationSlugs } from "@/lib/india";
import { saveImage } from "@/lib/storage";
import { getSettings } from "@/lib/settings";
import type { FormState } from "./auth";

const str = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};
const int = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  const n = parseInt(s, 10);
  return s === "" || Number.isNaN(n) ? null : n;
};
const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((s) => s.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 20);

const gymSchema = z.object({
  name: z.string().trim().min(2, "Enter the gym name").max(100),
  description: z.string().trim().max(3000).optional(),
  contactName: z.string().trim().min(2, "Enter a contact person"),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"),
  contactEmail: z.string().trim().email("Enter a valid email"),
  website: z.string().trim().max(200).optional(),
  address: z.string().trim().min(5, "Enter the full address"),
  state: z.string().trim().min(2, "Select a state"),
  city: z.string().trim().min(2, "Enter the city"),
  area: z.string().trim().min(2, "Enter the area / locality"),
});

export async function saveGymProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("GYM");
  const p = gymSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const pincode = str(fd.get("pincode"));
  if (pincode && !/^\d{6}$/.test(pincode)) return { error: "Pincode must be 6 digits" };
  const pin = parseLatLng(String(fd.get("lat") || ""), String(fd.get("lng") || ""));
  try {
    const logoFile = fd.get("logo");
    const coverFile = fd.get("coverPhoto");
    const logo = logoFile instanceof File && logoFile.size > 0 ? await saveImage(logoFile, "gyms", 400) : undefined;
    const coverPhoto = coverFile instanceof File && coverFile.size > 0 ? await saveImage(coverFile, "gyms", 1600) : undefined;
    const data = {
      ...d,
      description: d.description || null,
      website: d.website || null,
      country: str(fd.get("country")) ?? "India",
      pincode,
      ...locationSlugs(d.state, d.city, d.area),
      facilities: fd.getAll("facilities").map(String).slice(0, 20),
      memberCount: int(fd.get("memberCount")),
      establishedYear: int(fd.get("establishedYear")),
      onboardingComplete: true,
      ...(pin ? { lat: pin.lat, lng: pin.lng } : {}),
      ...(logo ? { logo } : {}),
      ...(coverPhoto ? { coverPhoto } : {}),
    };
    if (user.gym) {
      await db.gymProfile.update({ where: { id: user.gym.id }, data });
    } else {
      await db.gymProfile.create({ data: { ...data, userId: user.id, slug: `${slugify(`${d.name} ${d.area} ${d.city}`)}-${randomSuffix(4)}` } });
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save" };
  }
  revalidatePath("/gym");
  if (fd.get("mode") === "edit") return { ok: "Gym profile saved" };
  redirect("/gym?welcome=1");
}

const jobSchema = z.object({
  title: z.string().trim().min(4, "Enter a job title").max(100),
  roleType: z.string().trim().min(2, "Select a role"),
  description: z.string().trim().min(30, "Describe the job in at least 30 characters").max(5000),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "FREELANCE", "CONTRACT"]),
  state: z.string().trim().min(2, "Select a state"),
  city: z.string().trim().min(2, "Enter the city"),
});

export async function saveJob(_: FormState, fd: FormData): Promise<FormState> {
  const { gym } = await requireGym();
  const p = jobSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const area = str(fd.get("area"));
  const salaryMin = int(fd.get("salaryMin"));
  const salaryMax = int(fd.get("salaryMax"));
  if (salaryMin && salaryMax && salaryMin > salaryMax) return { error: "Minimum salary can't be more than maximum" };
  const gender = str(fd.get("genderPref"));
  const slugs = locationSlugs(d.state, d.city, area);
  const data = {
    ...d,
    area,
    stateSlug: slugs.stateSlug!,
    citySlug: slugs.citySlug!,
    areaSlug: slugs.areaSlug,
    country: str(fd.get("country")) ?? "India",
    salaryMin,
    salaryMax,
    experienceMin: int(fd.get("experienceMin")) ?? 0,
    openings: Math.max(int(fd.get("openings")) ?? 1, 1),
    genderPref: gender === "MALE" || gender === "FEMALE" ? (gender as "MALE" | "FEMALE") : null,
    shiftTiming: str(fd.get("shiftTiming")),
    requirements: lines(fd.get("requirements")),
    benefits: lines(fd.get("benefits")),
  };

  const id = str(fd.get("id"));
  if (id) {
    const job = await db.job.findFirst({ where: { id, gymId: gym.id } });
    if (!job) return { error: "Job not found" };
    await db.job.update({ where: { id }, data });
    revalidatePath(`/jobs/${job.slug}`);
    redirect(`/gym/jobs/${id}?saved=1`);
  }

  const s = await getSettings();
  const now = new Date();
  const job = await db.job.create({
    data: {
      ...data,
      gymId: gym.id,
      slug: `${slugify(`${d.title} ${area ?? ""} ${d.city}`)}-${randomSuffix(5)}`,
      ...(s.pricingEnabled
        ? { status: "PENDING_PAYMENT" as const }
        : { status: "ACTIVE" as const, publishedAt: now, expiresAt: new Date(now.getTime() + s.jobPostDays * 86400000) }),
    },
  });
  revalidatePath("/jobs");
  redirect(`/gym/jobs/${job.id}?created=1`);
}

export async function setJobStatus(fd: FormData) {
  const { gym } = await requireGym();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  const job = await db.job.findFirst({ where: { id, gymId: gym.id } });
  if (!job) return;
  if (status === "CLOSED") await db.job.update({ where: { id }, data: { status: "CLOSED" } });
  if (status === "REOPEN") {
    const s = await getSettings();
    const stillPaid = job.expiresAt && job.expiresAt > new Date();
    if (!s.pricingEnabled || stillPaid) {
      const now = new Date();
      await db.job.update({
        where: { id },
        data: { status: "ACTIVE", ...(stillPaid ? {} : { publishedAt: now, expiresAt: new Date(now.getTime() + s.jobPostDays * 86400000) }) },
      });
    } else {
      await db.job.update({ where: { id }, data: { status: "PENDING_PAYMENT" } });
    }
  }
  revalidatePath(`/gym/jobs/${id}`);
  revalidatePath(`/jobs/${job.slug}`);
}

export async function setApplicationStatus(fd: FormData) {
  const { gym } = await requireGym();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!["APPLIED", "SHORTLISTED", "REJECTED", "HIRED"].includes(status)) return;
  const app = await db.application.findFirst({ where: { id, job: { gymId: gym.id } } });
  if (!app) return;
  await db.application.update({ where: { id }, data: { status: status as "HIRED" } });
  if (status === "HIRED") await markTrainerHired(gym.id, app.trainerId);
  revalidatePath(`/gym/jobs/${app.jobId}`);
}
