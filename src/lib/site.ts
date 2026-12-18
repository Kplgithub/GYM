export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "GymHire";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_TAGLINE = "India's hiring platform for gym trainers";
export const SITE_DESCRIPTION =
  "Find gym trainer jobs near you or hire certified personal trainers in your city. Trainers show their physique, experience and location. Gyms post vacancies and hire fast.";

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

export const imageUrl = (u?: string | null) => (!u ? undefined : u.startsWith("http") ? u : absoluteUrl(u));

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@gymhire.in";
