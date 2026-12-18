import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <InfoPage title="Terms of Service" updated="December 2026">
      <p>By using {SITE_NAME} you agree to these terms.</p>
      <h2>Accounts</h2>
      <ul>
        <li>You must give true information, including real photos and body stats.</li>
        <li>You sign in with a one-time password (OTP) sent to your mobile number. Do not share an OTP with anyone.</li>
        <li>We may suspend accounts that post fake, offensive or misleading content.</li>
      </ul>
      <h2>Job posts and hiring</h2>
      <p>Gyms are responsible for the accuracy of their job posts and for their hiring decisions. {SITE_NAME} is a platform that connects trainers and gyms. We are not the employer and do not guarantee a job or a hire.</p>
      <h2>Paid plans</h2>
      <p>Prices are shown in Indian Rupees before payment. A trainer premium plan or a job post is active for the number of days shown at the time of purchase. See our Refund Policy for refunds.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </InfoPage>
  );
}
