"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Building2, Crown, FileText, Globe, LayoutDashboard, LogOut, PlusCircle, Search, UserRound } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "../Logo";

const ICONS = { LayoutDashboard, UserRound, Briefcase, FileText, Crown, PlusCircle, Search, Building2 };
type Item = { href: string; label: string; icon: keyof typeof ICONS; short: string };

const TRAINER: Item[] = [
  { href: "/trainer", label: "Overview", short: "Home", icon: "LayoutDashboard" },
  { href: "/trainer/profile", label: "My profile", short: "Profile", icon: "UserRound" },
  { href: "/jobs", label: "Find gym jobs", short: "Jobs", icon: "Briefcase" },
  { href: "/trainer/applications", label: "My applications", short: "Applied", icon: "FileText" },
  { href: "/trainer/premium", label: "Plan & premium", short: "Plan", icon: "Crown" },
];
const GYM: Item[] = [
  { href: "/gym", label: "Overview", short: "Home", icon: "LayoutDashboard" },
  { href: "/gym/jobs/new", label: "Post a job", short: "Post", icon: "PlusCircle" },
  { href: "/trainers", label: "Search trainers", short: "Trainers", icon: "Search" },
  { href: "/gym/profile", label: "Gym profile", short: "Profile", icon: "Building2" },
];

export function PortalShell({ role, name, photo, status, minimal, children }: { role: "TRAINER" | "GYM"; name: string; photo?: string | null; status?: string; minimal?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const items = role === "TRAINER" ? TRAINER : GYM;
  const isActive = (href: string) => (href === "/trainer" || href === "/gym" ? path === href : path.startsWith(href));
  const portal = role === "TRAINER" ? "Trainer portal" : "Gym portal";

  const avatar = (
    <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand/10 text-sm font-bold text-brand-dark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : name.slice(0, 1).toUpperCase()}
    </span>
  );

  return (
    <div className="min-h-dvh bg-ink lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col border-r border-line bg-white px-4 py-5 lg:flex">
        <div className="px-2"><Logo href={role === "TRAINER" ? "/trainer" : "/gym"} /></div>
        <p className="mt-6 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{portal}</p>
        {!minimal && (
          <nav className="mt-2 flex flex-col gap-1">
            {items.map((i) => {
              const Icon = ICONS[i.icon];
              const on = isActive(i.href);
              return (
                <Link key={i.href} href={i.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${on ? "bg-brand/10 text-brand-dark" : "text-soft hover:bg-slate-50 hover:text-fg"}`}>
                  <Icon size={18} className={on ? "text-brand" : "text-muted"} /> {i.label}
                </Link>
              );
            })}
          </nav>
        )}
        <div className="mt-auto space-y-3">
          <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-slate-50 hover:text-fg"><Globe size={16} /> Visit website</Link>
          <div className="flex items-center gap-3 rounded-2xl border border-line p-3">
            {avatar}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{name}</p>
              {status && <p className="truncate text-xs text-muted">{status}</p>}
            </div>
            <form action={logoutAction}>
              <button aria-label="Log out" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-slate-100 hover:text-fg"><LogOut size={16} /></button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
        <Logo href={role === "TRAINER" ? "/trainer" : "/gym"} />
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted">{portal}</span>
          <form action={logoutAction}><button aria-label="Log out" className="grid h-9 w-9 place-items-center rounded-full border border-line"><LogOut size={15} /></button></form>
        </div>
      </div>

      <main className={`min-w-0 flex-1 ${minimal ? "" : "pb-24 lg:pb-0"}`}>{children}</main>

      {/* Mobile bottom tab bar */}
      {!minimal && (
        <nav className="fixed inset-x-0 bottom-0 z-30 grid border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
          {items.map((i) => {
            const Icon = ICONS[i.icon];
            const on = isActive(i.href);
            return (
              <Link key={i.href} href={i.href} className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${on ? "text-brand" : "text-muted"}`}>
                <Icon size={20} /> {i.short}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
