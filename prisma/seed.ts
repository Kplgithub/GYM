/**
 * npm run db:seed          → creates the admin user + default settings
 * npm run db:seed -- --demo → also adds demo trainers, gyms and jobs (local testing only)
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const rnd = () => Math.random().toString(36).slice(2, 6);

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  await db.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
  });
  for (const [key, value] of Object.entries({ pricingEnabled: "false", trainerPremiumPrice: "599", jobPostPrice: "1199", premiumDays: "30", jobPostDays: "30" })) {
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log(`Admin ready: ${email}`);

  if (!process.argv.includes("--demo")) return;
  const pw = await bcrypt.hash("Demo@1234", 10);
  const places: [string, string, string][] = [
    ["Maharashtra", "Mumbai", "Andheri West"],
    ["Maharashtra", "Mumbai", "Bandra"],
    ["Maharashtra", "Pune", "Kothrud"],
    ["Delhi", "New Delhi", "Saket"],
    ["Karnataka", "Bengaluru", "Koramangala"],
    ["Haryana", "Gurugram", "Sector 29"],
  ];
  const names = ["Rahul Sharma", "Priya Kapoor", "Aman Verma", "Sneha Patil", "Vikram Singh", "Neha Joshi", "Arjun Mehta", "Kavya Reddy", "Rohit Yadav", "Simran Kaur", "Karan Malhotra", "Ananya Iyer"];
  const specs = [["Personal Training", "Weight Loss"], ["Yoga", "Women's Fitness"], ["Bodybuilding", "Strength & Conditioning"], ["Zumba", "Aerobics"], ["CrossFit", "HIIT", "Functional Training"], ["Powerlifting", "Nutrition & Diet"]];
  for (const [i, n] of names.entries()) {
    const [state, city, area] = places[i % places.length];
    const female = ["Priya", "Sneha", "Neha", "Kavya", "Simran", "Ananya"].includes(n.split(" ")[0]);
    const h = female ? 160 + (i % 8) : 170 + (i % 12);
    const w = female ? 54 + (i % 7) : 70 + (i % 15);
    const e = `demo.trainer${i + 1}@example.com`;
    const first = n.split(" ")[0].toLowerCase();
    const photo = `/images/trainers/${first}.webp`;
    const gallery = [photo, ...(female ? ["/images/trainers/physique-f-1.webp", "/images/trainers/physique-f-2.webp"] : ["/images/trainers/physique-m-1.webp", "/images/trainers/physique-m-2.webp", "/images/trainers/physique-m-3.webp"])];
    const existing = await db.user.findUnique({ where: { email: e }, include: { trainer: { include: { photos: true } } } });
    if (existing) {
      // Backfill real photos on demo rows created before images were added.
      if (existing.trainer && !existing.trainer.profilePhoto) {
        await db.trainerProfile.update({ where: { id: existing.trainer.id }, data: { profilePhoto: photo } });
        if (!existing.trainer.photos.length) await db.trainerPhoto.createMany({ data: gallery.map((url, order) => ({ trainerId: existing.trainer!.id, url, order })) });
      }
      continue;
    }
    await db.user.create({
      data: {
        email: e, name: n, phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`, role: "TRAINER", passwordHash: pw,
        trainer: {
          create: {
            slug: `${slug(`${n} fitness trainer ${city}`)}-${rnd()}`, fullName: n, gender: female ? "FEMALE" : "MALE",
            dateOfBirth: new Date(1990 + (i % 10), i % 12, 10), headline: `${specs[i % specs.length][0]} coach · ${3 + (i % 8)} yrs experience`,
            bio: "Certified trainer focused on sustainable results. I have helped 150+ clients transform with structured training and nutrition.",
            experienceYears: 2 + (i % 9), specializations: specs[i % specs.length], certifications: ["ACE", "K11"].slice(0, 1 + (i % 2)),
            languages: ["Hindi", "English"], heightCm: h, weightKg: w, bmi: Math.round((w / ((h / 100) ** 2)) * 10) / 10,
            bodyFatPct: female ? 20 + (i % 5) : 11 + (i % 6), phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`, contactEmail: e,
            state, city, area, stateSlug: slug(state), citySlug: slug(city), areaSlug: slug(area),
            openToWork: i % 3 !== 2, preferredType: "FULL_TIME", expectedSalaryMin: 18000 + i * 1000, expectedSalaryMax: 30000 + i * 1500,
            onboardingComplete: true, onboardingStep: 6, isVerified: i % 2 === 0,
            profilePhoto: photo, photos: { create: gallery.map((url, order) => ({ url, order })) },
          },
        },
      },
    });
  }
  const gyms = ["Iron Paradise Fitness", "Muscle Factory", "FitZone Studio", "Pulse Gym & Spa"];
  for (const [i, g] of gyms.entries()) {
    const [state, city, area] = places[i % places.length];
    const e = `demo.gym${i + 1}@example.com`;
    const cover = `/images/gyms/gym-${i + 1}.webp`;
    const logo = `/images/gyms/gym-${i + 1}-logo.webp`;
    const existingGym = await db.user.findUnique({ where: { email: e }, include: { gym: true } });
    if (existingGym) {
      if (existingGym.gym && !existingGym.gym.coverPhoto) await db.gymProfile.update({ where: { id: existingGym.gym.id }, data: { coverPhoto: cover, logo } });
      continue;
    }
    const user = await db.user.create({
      data: {
        email: e, name: `${g} Owner`, phone: `97${String(20000000 + i * 7654321).slice(0, 8)}`, role: "GYM", passwordHash: pw,
        gym: {
          create: {
            slug: `${slug(`${g} ${area} ${city}`)}-${rnd()}`, name: g, description: `${g} is a premium fitness centre in ${area} with modern equipment and 500+ active members.`,
            contactName: "Manager", phone: `97${String(20000000 + i * 7654321).slice(0, 8)}`, contactEmail: e, address: `Main Road, ${area}`,
            state, city, area, stateSlug: slug(state), citySlug: slug(city), areaSlug: slug(area),
            facilities: ["Cardio Zone", "Free Weights", "Strength Machines", "AC", "Locker Rooms"], memberCount: 300 + i * 150, establishedYear: 2012 + i,
            onboardingComplete: true, isVerified: i % 2 === 0, coverPhoto: cover, logo,
          },
        },
      },
      include: { gym: true },
    });
    const roles = ["Personal Trainer", "Floor Trainer", "Yoga Instructor"];
    for (const [k, r] of roles.slice(0, 2 + (i % 2)).entries()) {
      const now = Date.now() - k * 86400000;
      await db.job.create({
        data: {
          gymId: user.gym!.id, slug: `${slug(`${r} ${area} ${city}`)}-${rnd()}`, title: `${r} — ${k % 2 ? "Evening" : "Morning"} shift`, roleType: r,
          description: `We are hiring an energetic ${r.toLowerCase()} for our ${area} branch. You will train members, design workout plans and help grow our PT revenue. Attractive incentives on personal training sessions.`,
          employmentType: "FULL_TIME", salaryMin: 18000 + k * 4000, salaryMax: 30000 + k * 6000, experienceMin: k, openings: 1 + k,
          shiftTiming: k % 2 ? "4 PM – 10 PM" : "6 AM – 12 PM", requirements: ["Certification preferred", "Good communication", "Fit physique"],
          benefits: ["PT incentives", "Free membership", "Paid leaves"], state, city, area, stateSlug: slug(state), citySlug: slug(city), areaSlug: slug(area),
          status: "ACTIVE", isPaid: false, publishedAt: new Date(now), expiresAt: new Date(now + 30 * 86400000),
        },
      });
    }
  }
  console.log("Demo data added. Demo logins: demo.trainer1@example.com / demo.gym1@example.com, password Demo@1234");
}

main().finally(() => db.$disconnect());
