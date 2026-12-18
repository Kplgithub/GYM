import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <InfoPage title="Privacy Policy" updated="December 2026">
      <p>This policy explains what information {SITE_NAME} collects and how it is used.</p>
      <h2>Information we collect</h2>
      <ul>
        <li>Account details: name, mobile number (verified by OTP) and email if you give one.</li>
        <li>Trainer profile: photos, gender, date of birth, height, weight, body measurements, skills, certifications and location.</li>
        <li>Gym profile: gym name, address, contact person, phone, email and photos.</li>
        <li>Payments are processed by Razorpay. We store the payment reference, not your card or UPI details.</li>
      </ul>
      <h2>Who can see your information</h2>
      <p>Trainer profiles (photos, stats, skills and area) are public when listed. A trainer&apos;s phone number and email are never shown publicly. They are shown only to gyms the trainer applies to, or to gyms with an active job post, as described on the pricing page.</p>
      <h2>Your choices</h2>
      <p>You can edit your profile at any time, turn off Open to work, or ask us to delete your account by writing to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      <h2>Cookies</h2>
      <p>We use essential cookies only, to keep you logged in.</p>
    </InfoPage>
  );
}
