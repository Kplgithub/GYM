"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { logoutAction } from "@/app/actions/auth";
import { MobileMenu } from "./MobileMenu";

const read = () => document.cookie.match(/(?:^|; )gh_role=([^;]+)/)?.[1] ?? "";
const subscribe = () => () => {};

export function HeaderAuth({ nav }: { nav: { href: string; label: string }[] }) {
  const role = useSyncExternalStore(subscribe, read, () => "");
  const mobile = role
    ? [...nav, { href: "/dashboard", label: "Dashboard" }]
    : [...nav, { href: "/login", label: "Log in" }, { href: "/signup", label: "Join free" }];
  return (
    <div className="flex items-center gap-2">
      {role ? (
        <>
          <Link href="/dashboard" className="btn-primary btn-sm">Dashboard</Link>
          <form action={logoutAction} className="hidden md:block">
            <button className="btn-ghost btn-sm">Log out</button>
          </form>
        </>
      ) : (
        <>
          <Link href="/login" className="hidden text-sm text-soft hover:text-white sm:block">Log in</Link>
          <Link href="/signup" className="btn-primary btn-sm">Join free</Link>
        </>
      )}
      <MobileMenu links={mobile} />
    </div>
  );
}
