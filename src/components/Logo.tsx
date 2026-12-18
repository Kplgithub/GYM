import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function Logo({ href = "/", suffix, light }: { href?: string; suffix?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-black tracking-tight" aria-label={`${SITE_NAME} home`}>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
          <path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" />
        </svg>
      </span>
      <span className={`h-display text-lg ${light ? "!text-white" : ""}`}>
        {SITE_NAME}
        {suffix && <span className="ml-1.5 rounded bg-brand/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-brand">{suffix}</span>}
      </span>
    </Link>
  );
}
