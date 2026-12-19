import Link from "next/link";
import { BadgeCheck, Briefcase, Clock, MapPin, Navigation } from "lucide-react";
import { Photo } from "./Photo";
import { EMPLOYMENT_LABEL } from "@/lib/constants";
import { cmToFeet, locationLine, salaryRange, timeAgo } from "@/lib/format";

export function OpenToWorkBadge({ small }: { small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-work font-bold uppercase tracking-wide text-white shadow-sm ${small ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"}`}>
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
      </span>
      Open to work
    </span>
  );
}

type TrainerCardData = {
  slug: string;
  fullName: string;
  headline: string | null;
  profilePhoto: string | null;
  city: string | null;
  area: string | null;
  state: string | null;
  experienceYears: number;
  heightCm: number | null;
  weightKg: number | null;
  bmi: number | null;
  specializations: string[];
  openToWork: boolean;
  isVerified: boolean;
};

export function TrainerCard({ t, priority }: { t: TrainerCardData; priority?: boolean }) {
  return (
    <Link href={`/trainers/${t.slug}`} className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand/50">
      <div className="relative aspect-[4/5]">
        <Photo src={t.profilePhoto} alt={`${t.fullName} gym trainer`} priority={priority} className="h-full w-full transition duration-500 group-hover:scale-[1.03]" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        {t.openToWork && (
          <div className="absolute left-3 top-3">
            <OpenToWorkBadge small />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="flex items-center gap-1.5 text-lg font-bold leading-tight text-white">
            {t.fullName}
            {t.isVerified && <BadgeCheck size={16} className="text-sky-300" aria-label="Verified" />}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
            <MapPin size={12} /> {locationLine(t.area, t.city)}
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Exp" value={`${t.experienceYears}y`} />
          <Stat label="Height" value={t.heightCm ? cmToFeet(t.heightCm) : "—"} />
          <Stat label="BMI" value={t.bmi ? String(t.bmi) : "—"} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {t.specializations.slice(0, 3).map((s) => (
            <span key={s} className="chip">{s}</span>
          ))}
        </div>
      </div>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-fg/[.04] py-2">
      <div className="text-sm font-bold">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

type JobCardData = {
  slug: string;
  title: string;
  roleType: string;
  employmentType: string;
  salaryMin: number | null;
  salaryMax: number | null;
  experienceMin: number;
  city: string;
  area: string | null;
  state: string;
  publishedAt: Date | null;
  createdAt: Date;
  gym: { name: string; logo: string | null; isVerified: boolean };
};

export function JobCard({ j, href, distance }: { j: JobCardData; href?: string; distance?: string }) {
  return (
    <Link href={href ?? `/jobs/${j.slug}`} className="group card flex gap-4 p-4 transition hover:border-brand/50 sm:p-5">
      <Photo src={j.gym.logo} alt={j.gym.name} className="h-14 w-14 shrink-0 rounded-xl" sizes="56px" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-bold group-hover:text-brand">{j.title}</h3>
            <p className="flex items-center gap-1 text-sm text-soft">
              {j.gym.name} {j.gym.isVerified && <BadgeCheck size={14} className="text-brand" />}
            </p>
          </div>
          <span className="chip-brand">{salaryRange(j.salaryMin, j.salaryMax).replace(" / month", "/mo")}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1"><MapPin size={12} /> {locationLine(j.area, j.city)}</span>
          <span className="flex items-center gap-1"><Briefcase size={12} /> {EMPLOYMENT_LABEL[j.employmentType]}</span>
          <span className="flex items-center gap-1"><Clock size={12} /> {timeAgo(j.publishedAt ?? j.createdAt)}</span>
          {j.experienceMin > 0 && <span>{j.experienceMin}+ yrs exp</span>}
          {distance && <span className="flex items-center gap-1 font-semibold text-work"><Navigation size={12} /> {distance}</span>}
        </div>
      </div>
    </Link>
  );
}


type GymCardData = {
  slug: string;
  name: string;
  logo: string | null;
  coverPhoto: string | null;
  area: string | null;
  city: string | null;
  isVerified: boolean;
  facilities: string[];
  _count?: { jobs: number };
};

export function GymCard({ g, distance }: { g: GymCardData; distance?: string }) {
  const open = g._count?.jobs ?? 0;
  return (
    <Link href={`/gyms/${g.slug}`} className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand/50">
      <div className="relative">
        <Photo src={g.coverPhoto} alt={g.name} className="aspect-[16/7] w-full transition duration-500 group-hover:scale-[1.02]" sizes="(max-width: 768px) 100vw, 400px" />
        {open > 0 && <span className="absolute right-3 top-3 rounded-full bg-work px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">Hiring</span>}
      </div>
      <div className="flex items-start gap-3 p-4">
        <Photo src={g.logo} alt={`${g.name} logo`} className="-mt-9 h-14 w-14 shrink-0 rounded-2xl border-4 border-white bg-white shadow" sizes="56px" />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1.5 truncate font-bold group-hover:text-brand">{g.name} {g.isVerified && <BadgeCheck size={15} className="text-brand" />}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1"><MapPin size={12} /> {locationLine(g.area, g.city)}</span>
            {distance && <span className="flex items-center gap-1 font-semibold text-work"><Navigation size={12} /> {distance}</span>}
          </p>
          {g.facilities.length > 0 && <p className="mt-2 line-clamp-1 text-xs text-soft">{g.facilities.slice(0, 4).join(" · ")}</p>}
        </div>
      </div>
    </Link>
  );
}
