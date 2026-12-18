import { LocationLanding, locationMetadata } from "@/components/seo/LocationLanding";

export const revalidate = 600;

// Rendered on first visit, then cached (ISR) — every state/city/area page gets a fast static copy.
export function generateStaticParams() {
  return [];
}

type P = { params: Promise<{ loc: string[] }> };

export async function generateMetadata({ params }: P) {
  return locationMetadata("trainers", (await params).loc);
}

export default async function Page({ params }: P) {
  return <LocationLanding kind="trainers" segs={(await params).loc} />;
}
