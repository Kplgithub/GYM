import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="theme-admin min-h-dvh bg-ink lg:flex">
      <AdminSidebar email={admin.email ?? ""} />
      <div className="min-w-0 flex-1">
        <div className="hidden h-14 items-center justify-between border-b border-line bg-white px-8 text-sm lg:flex">
          <span className="font-semibold text-soft">Admin console</span>
          <span className="text-muted">Signed in as <b className="text-fg">{admin.email}</b></span>
        </div>
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
