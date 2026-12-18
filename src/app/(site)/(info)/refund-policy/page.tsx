import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Refund Policy", alternates: { canonical: "/refund-policy" } };

export default function Refund() {
  return (
    <InfoPage title="Refund Policy" updated="December 2026">
      <p>Trainer premium plans and gym job posts are digital services that start as soon as payment is confirmed.</p>
      <h2>When we refund</h2>
      <ul>
        <li>You were charged twice for the same purchase.</li>
        <li>Money was deducted but the plan or job post was not activated.</li>
        <li>A job post was removed by us within 24 hours for a reason other than a policy violation.</li>
      </ul>
      <h2>When we don&apos;t refund</h2>
      <ul>
        <li>After a premium plan or job post has been activated and used.</li>
        <li>Accounts suspended for fake or misleading content.</li>
      </ul>
      <h2>How to request</h2>
      <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> within 7 days with your registered email and Razorpay payment ID. Approved refunds go back to the original payment method within 5–7 working days.</p>
    </InfoPage>
  );
}
