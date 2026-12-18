import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "About us", description: `${SITE_NAME} is India's hiring platform built only for gym trainers and gyms.`, alternates: { canonical: "/about" } };

export default function About() {
  return (
    <InfoPage title={`About ${SITE_NAME}`}>
      <p>Gym trainers in India usually find work through referrals and word of mouth. They rarely know which gyms near them are hiring. Gyms, on the other hand, struggle to find trainers who are available, nearby and right for their members.</p>
      <p>{SITE_NAME} fixes this. Trainers create a free profile with their physique photos, height, weight, BMI, certifications and exact area. Gyms register, search trainers by area and city, post vacancies and see every applicant&apos;s full profile.</p>
      <h2>What we believe</h2>
      <ul>
        <li>A trainer&apos;s physique and stats are their resume. They should be front and centre.</li>
        <li>Local hiring is faster hiring. Every profile and job has an area, city and state.</li>
        <li>Pricing should be simple and in rupees, with free onboarding for everyone.</li>
      </ul>
    </InfoPage>
  );
}
