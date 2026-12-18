import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us", description: `Get in touch with the ${SITE_NAME} team.`, alternates: { canonical: "/contact" } };

export default function Contact() {
  return (
    <InfoPage title="Contact us">
      <p>Questions about your trainer profile, a job post, a payment or anything else? Write to us and we&apos;ll reply within one working day.</p>
      <a href={`mailto:${CONTACT_EMAIL}`} className="card inline-flex items-center gap-3 p-5 font-semibold !text-fg no-underline">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand"><Mail size={18} /></span> {CONTACT_EMAIL}
      </a>
      <p>For payment issues, please include your registered email and the Razorpay payment ID from your receipt.</p>
    </InfoPage>
  );
}
