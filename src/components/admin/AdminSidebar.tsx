"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, Briefcase, Building2, CreditCard, Dumbbell, FileText, Menu, Settings, X } from "lucide-react";
import { Logo } from "../Logo";
import { adminLogoutAction } from "@/app/actions/auth";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/trainers", label: "Trainers", icon: Dumbbell },
  { href: "/admin/gyms", label: "Gyms", icon: Building2 },
  { href: "/admin/jobs", label: "Job posts", icon: Briefcase },
  { href: "/admin/applications", label: "Applications", icon: FileText },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/settings", label: "Settings & pricing", icon: Settings },
];

export function AdminSidebar({ email }: { email: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-brand text-white font-semibold shadow-lg shadow-brand/30" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
            <Icon size={17} /> {label}
          </Link>
        );
      })}
    </nav>
  );
  const footer = (
    <div className="border-t border-white/10 pt-4 text-xs text-slate-400">
      <p className="mb-2 truncate">{email}</p>
      <div className="flex gap-2">
        <Link href="/" target="_blank" className="btn btn-sm border border-white/15 text-slate-200 hover:bg-white/10">View site</Link>
        <form action={adminLogoutAction}><button className="btn btn-sm border border-white/15 text-slate-200 hover:bg-white/10">Log out</button></form>
      </div>
    </div>
  );
  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-[#0b1220] px-4 lg:hidden">
        <Logo href="/admin" suffix="Admin" light />
        <button onClick={() => setOpen(!open)} aria-label="Menu" className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white">{open ? <X size={16} /> : <Menu size={16} />}</button>
      </div>
      {open && <div className="fixed inset-0 top-14 z-30 flex flex-col gap-4 bg-[#0b1220] p-4 lg:hidden">{nav}{footer}</div>}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 bg-[#0b1220] p-5 lg:flex">
        <Logo href="/admin" suffix="Admin" light />
        <p className="-mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Control panel</p>
        {nav}
        {footer}
      </aside>
    </>
  );
}
