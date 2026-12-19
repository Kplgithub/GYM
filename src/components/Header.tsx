import Link from "next/link";
import { Logo } from "./Logo";
import { HeaderAuth } from "./HeaderAuth";

const NAV = [
  { href: "/jobs", label: "Gym Jobs" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/locations", label: "Cities" },
  { href: "/pricing", label: "Pricing" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-3.5 py-2 text-sm text-soft transition hover:bg-fg/5 hover:text-fg">
              {l.label}
            </Link>
          ))}
        </nav>
        <HeaderAuth nav={NAV} />
      </div>
    </header>
  );
}
