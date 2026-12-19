import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarDays, Globe, Mail, MapPin, Navigation, Phone, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getAdmin, getUser } from "@/lib/auth";
import { activeJobWhere } from "@/lib/access";
import { jobCardInclude } from "@/lib/search";
import { JobCard } from "@/components/Cards";
import { Photo } from "@/components/Photo";
import { locationLine } from "@/lib/format";

export const metadata: Metadata = { title: "Gym", robots: { index: false } };

export default async function GymPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [user, admin] = await Promise.all([getUser(), getAdmin()]);
  if (!user && !admin) {
    const { redirect } = await import("next/navigation");
    redirect(`/login?next=${encodeURIComponent(`/gyms/${slug}`)}`);
  }
  const g = await db.gymProfile.findUnique({ where: { slug }, include: { user: { select: { isBlocked: true } } } });
  const owner = user?.gym?.id === g?.id;
  if (!g || (!owner && !admin && (g.isHidden || g.user.isBlocked || !g.onboardingComplete))) notFound();
  const jobs = await db.job.findMany({ where: { ...activeJobWhere(), gymId: g.id }, include: jobCardInclude, orderBy: { publishedAt: "desc" } });
  const maps = g.lat != null && g.lng != null
    ? `https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationLine(g.name, g.address, g.area, g.city, g.state))}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      {user?.role === "TRAINER" && <Link href="/gyms" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft size={14} /> All gyms</Link>}
      <div className="card overflow-hidden">
        <Photo src={g.coverPhoto} alt={g.name} className="aspect-[3/1] w-full sm:aspect-[4/1]" priority sizes="100vw" />
        <div className="flex flex-wrap items-end gap-4 p-5 sm:p-8">
          <Photo src={g.logo} alt={`${g.name} logo`} className="-mt-16 h-24 w-24 shrink-0 rounded-3xl border-4 border-white bg-white" sizes="96px" />
          <div className="min-w-0 flex-1">
            <h1 className="h-display flex items-center gap-2 text-3xl sm:text-4xl">{g.name} {g.isVerified && <BadgeCheck className="text-brand" />}</h1>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin size={14} /> {locationLine(g.address, g.area, g.city, g.state)}</p>
          </div>
          <a href={maps} target="_blank" rel="noopener" className="btn-ghost btn-sm"><Navigation size={14} /> Directions</a>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section>
          <h2 className="h-display mb-4 text-2xl">Open positions</h2>
          <div className="space-y-3">{jobs.length ? jobs.map((j) => <JobCard key={j.id} j={j} href={`/jobs/${j.slug}`} />) : <p className="card p-6 text-muted">No open positions right now. Check again soon.</p>}</div>
          {g.description && (
            <div className="mt-8">
              <h2 className="h-display mb-2 text-2xl">About the gym</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-soft">{g.description}</p>
            </div>
          )}
        </section>
        <aside className="space-y-4">
          <div className="card space-y-3 p-5 text-sm">
            <h2 className="font-bold">Gym details</h2>
            {g.memberCount && <p className="flex items-center gap-2 text-soft"><Users size={15} className="text-muted" /> {g.memberCount}+ members</p>}
            {g.establishedYear && <p className="flex items-center gap-2 text-soft"><CalendarDays size={15} className="text-muted" /> Since {g.establishedYear}</p>}
            {g.phone && <a href={`tel:+91${g.phone}`} className="flex items-center gap-2 text-soft hover:text-brand"><Phone size={15} className="text-muted" /> +91 {g.phone}</a>}
            {g.contactEmail && <a href={`mailto:${g.contactEmail}`} className="flex items-center gap-2 break-all text-soft hover:text-brand"><Mail size={15} className="text-muted" /> {g.contactEmail}</a>}
            {g.website && <a href={g.website} target="_blank" rel="noopener nofollow" className="flex items-center gap-2 break-all text-soft hover:text-brand"><Globe size={15} className="text-muted" /> {g.website.replace(/^https?:\/\//, "")}</a>}
          </div>
          {g.facilities.length > 0 && (
            <div className="card p-5">
              <h2 className="mb-3 text-sm font-bold">Facilities</h2>
              <div className="flex flex-wrap gap-1.5">{g.facilities.map((f) => <span key={f} className="chip">{f}</span>)}</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
