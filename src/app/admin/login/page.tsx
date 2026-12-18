import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { AdminLoginForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="theme-admin grid min-h-dvh place-items-center bg-[#0b1220] px-4">
      <div className="card w-full max-w-sm space-y-6 p-8">
        <Logo href="/admin/login" suffix="Admin" />
        <p className="-mt-3 text-sm text-muted">Sign in to the control panel</p>
        <AdminLoginForm />
      </div>
    </div>
  );
}
