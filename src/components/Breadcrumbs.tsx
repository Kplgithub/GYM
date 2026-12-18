import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { absoluteUrl } from "@/lib/site";

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        {items.map((i, idx) => (
          <span key={i.href} className="flex items-center gap-1.5">
            {idx > 0 && <span>/</span>}
            {idx === items.length - 1 ? <span className="text-soft">{i.name}</span> : <Link href={i.href} className="hover:text-white">{i.name}</Link>}
          </span>
        ))}
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((i, idx) => ({ "@type": "ListItem", position: idx + 1, name: i.name, item: absoluteUrl(i.href) })),
        }}
      />
    </>
  );
}
