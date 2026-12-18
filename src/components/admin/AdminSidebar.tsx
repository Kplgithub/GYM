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
          <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-lime text-black font-semibold" : "text-soft hover:bg-white/5"}`}>
            <Icon size={17} /> {label}
          </Link>
        );
      })}
    </nav>
  );
  const footer = (
    <div className="border-t border-line pt-4 text-xs text-muted">
      <p className="mb-2 truncate">{email}</p>
      <div className="flex gap-2">
        <Link href="/" target="_blank" className="btn-ghost btn-sm">View site</Link>
        <form action={adminLogoutAction}><button className="btn-ghost btn-sm">Log out</button></form>
      </div>
    </div>
  );
  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-coal px-4 lg:hidden">
        <Logo href="/admin" suffix="Admin" />
        <button onClick={() => setOpen(!open)} aria-label="Menu" className="grid h-9 w-9 place-items-center rounded-full border border-line">{open ? <X size={16} /> : <Menu size={16} />}</button>
      </div>
      {open && <div className="fixed inset-0 top-14 z-30 flex flex-col gap-4 bg-coal p-4 lg:hidden">{nav}{footer}</div>}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-line bg-coal p-5 lg:flex">
        <Logo href="/admin" suffix="Admin" />
        {nav}
        {footer}
      </aside>
    </>
  );
}
