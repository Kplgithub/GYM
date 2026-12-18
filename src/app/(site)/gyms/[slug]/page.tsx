import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BadgeCheck, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { activeJobWhere } from "@/lib/access";
import { jobCardInclude } from "@/lib/search";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JobCard } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { locationLine } from "@/lib/format";
import { imageUrl } from "@/lib/site";

const getGym = cache((slug: string) => db.gymProfile.findUnique({ where: { slug }, include: { user: { select: { isBlocked: true } } } }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = await getGym((await params).slug);
  if (!g) return {};
  const title = `${g.name}, ${locationLine(g.area, g.city)} — Trainer Jobs`;
  return {
    title,
    description: `${g.name} in ${locationLine(g.area, g.city, g.state)}. See open gym trainer jobs and apply directly.`,
    alternates: { canonical: `/gyms/${g.slug}` },
    robots: g.isHidden ? { index: false } : undefined,
    openGraph: { title, images: g.coverPhoto ? [imageUrl(g.coverPhoto)!] : undefined },
  };
}

export default async function GymPage({ params }: { params: Promise<{ slug: string }> }) {
  const g = await getGym((await params).slug);
  if (!g || g.isHidden || g.user.isBlocked || !g.onboardingComplete) notFound();
  const jobs = await db.job.findMany({ where: { ...activeJobWhere(), gymId: g.id }, include: jobCardInclude, orderBy: { publishedAt: "desc" } });
  return (
    <div className="container-x py-8">
      <Breadcrumbs items={[{ name: "Home", href: "/" }, ...(g.stateSlug && g.citySlug ? [{ name: `${g.city} jobs`, href: `/gym-trainer-jobs/${g.stateSlug}/${g.citySlug}` }] : []), { name: g.name, href: `/gyms/${g.slug}` }]} />
      <div className="card overflow-hidden">
        <Photo src={g.coverPhoto} alt={g.name} className="aspect-[3/1] w-full sm:aspect-[4/1]" priority sizes="100vw" />
        <div className="flex flex-wrap items-end gap-4 p-5 sm:p-8">
          <Photo src={g.logo} alt={`${g.name} logo`} className="-mt-16 h-24 w-24 shrink-0 rounded-3xl border-4 border-panel" sizes="96px" />
          <div className="flex-1">
            <h1 className="h-display flex items-center gap-2 text-3xl sm:text-4xl">{g.name} {g.isVerified && <BadgeCheck className="text-brand" />}</h1>
            <p className="flex items-center gap-1 text-sm text-muted"><MapPin size={14} /> {locationLine(g.address, g.area, g.city, g.state)}</p>
          </div>
          <div className="flex gap-6 text-sm">
            {g.memberCount && <div><b className="text-lg">{g.memberCount}+</b> <span className="text-muted">members</span></div>}
            {g.establishedYear && <div><span className="text-muted">Since</span> <b className="text-lg">{g.establishedYear}</b></div>}
          </div>
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <section>
          <h2 className="h-display mb-4 text-2xl">Open positions ({jobs.length})</h2>
          <div className="space-y-3">{jobs.length ? jobs.map((j) => <JobCard key={j.id} j={j} />) : <p className="text-muted">No open positions right now.</p>}</div>
        </section>
        <aside className="card h-fit space-y-4 p-5">
          {g.description && <p className="whitespace-pre-line text-sm text-soft">{g.description}</p>}
          {g.facilities.length > 0 && <div className="flex flex-wrap gap-1.5">{g.facilities.map((f) => <span key={f} className="chip">{f}</span>)}</div>}
        </aside>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ExerciseGym",
          name: g.name,
          image: imageUrl(g.coverPhoto ?? g.logo),
          address: { "@type": "PostalAddress", streetAddress: g.address, addressLocality: g.city, addressRegion: g.state, postalCode: g.pincode, addressCountry: "IN" },
        }}
      />
    </div>
  );
}
