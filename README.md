# GymHire — gym trainer hiring platform

Trainers onboard with their physique photos, height, weight, BMI and location (area, city, state, country) and mark themselves **Open to work**. Gyms register, search local trainers, post vacancies and see every applicant's full profile with phone and email. A separate admin panel controls everything, including whether pricing is on.

## Stack

- **Next.js 16** (App Router, React Server Components, TypeScript)
- **Tailwind CSS 4**: dark premium UI, mobile-first
- **PostgreSQL + Prisma 6**
- **Razorpay** for INR payments
- **sharp**: every upload is resized and converted to WebP (local disk or S3)

## Pricing rules (switchable from Admin → Settings)

| | Pricing OFF (default) | Pricing ON |
|---|---|---|
| Trainer onboarding | Free | Free |
| Trainer listed in search / Open to work / apply | Free | Needs Premium, ₹599 / 30 days |
| Gym registration | Free | Free |
| Gym job post | Live immediately | ₹1199 for 30 days, then live |
| Trainer phone & email for gyms | Visible to gyms | Visible to gyms with a paid live post, and on their applicants |

Prices and validity days are editable in the admin panel. When pricing is off, prices are hidden across the site.

## Main routes

- Public: `/`, `/jobs`, `/jobs/[slug]`, `/trainers`, `/trainers/[slug]`, `/gyms/[slug]`, `/pricing`, `/locations`
- SEO landing pages (auto-created for every state, city and area with listings):
  - `/gym-trainer-jobs/maharashtra/mumbai/andheri-west`
  - `/gym-trainers/maharashtra/mumbai/andheri-west`
- Trainer: `/trainer/onboarding` (5 steps), `/trainer`, `/trainer/profile`, `/trainer/applications`, `/trainer/premium`
- Gym: `/gym/onboarding`, `/gym`, `/gym/jobs/new`, `/gym/jobs/[id]` (applicants), `/gym/profile`
- Admin (separate login and cookie): `/admin/login`, `/admin`, trainers, gyms, jobs, applications, payments, settings

## SEO and speed

- Server-rendered HTML, very little client JavaScript, WebP images, `next/font`
- Location pages cached with ISR (10 min); home and pricing cached for 5 min
- `sitemap.xml` (all states, cities, areas with listings, jobs, trainers, gyms) and `robots.txt`
- JSON-LD: `JobPosting` (Google for Jobs), `ProfilePage/Person`, `ExerciseGym`, `BreadcrumbList`, `FAQPage`, `WebSite` with search
- Filtered search pages are `noindex`. Clean location URLs are canonical.

## Local setup

```bash
cp .env.example .env        # fill DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npx prisma migrate deploy   # create tables
npm run db:seed             # admin user + default settings
npm run db:demo             # optional demo trainers, gyms and jobs
npm run dev
```

Trainers and gyms sign in with their **mobile number + OTP** (no password). The mobile number is mandatory at signup and verified by OTP. Only the admin uses email + password.

Demo logins (after `db:demo`): trainer mobile `9810000000`, gym mobile `9720000000`. In development the OTP is shown on screen (OTP test mode).

### SMS / OTP setup

| Env | Meaning |
| --- | --- |
| `SMS_PROVIDER` | `msg91` or `fast2sms` |
| `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID` | MSG91 Flow API. The template must be DLT approved and contain the `##otp##` variable (`MSG91_OTP_VAR` to rename). |
| `FAST2SMS_API_KEY` | Fast2SMS OTP route |
| `OTP_TEST_MODE` | `true` on a staging server to show the OTP on screen instead of sending SMS. Never on live. |

OTPs are 6 digits, valid for 5 minutes, hashed in the database, 5 wrong tries max, resend after 30 s, max 5 per number and 20 per IP per hour.

Without Razorpay keys, payments run in **test mode** in development (a confirm box simulates success).

## Production

1. Create a PostgreSQL database (Neon, Supabase, RDS…) and set the env vars from `.env.example`.
2. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. In the Razorpay dashboard add a webhook to `https://yourdomain/api/payments/webhook` (events `payment.captured`, `order.paid`) and set `RAZORPAY_WEBHOOK_SECRET`.
3. On serverless hosting (Vercel), set `S3_BUCKET` so uploads persist. On a VPS, local `UPLOAD_DIR` works.
4. `npm run build && npx prisma migrate deploy && npm run db:seed && npm start`
5. Submit `https://yourdomain/sitemap.xml` in Google Search Console.
