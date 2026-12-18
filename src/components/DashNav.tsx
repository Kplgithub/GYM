import Link from "next/link";

export function DashNav({ items, active }: { items: { href: string; label: string }[]; active: string }) {
  return (
    <nav className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${active === i.href ? "border-lime text-white" : "border-transparent text-muted hover:text-white"}`}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
