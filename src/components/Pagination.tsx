import Link from "next/link";

export function Pagination({ page, pages, base, params }: { page: number; pages: number; base: string; params: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams(Object.entries({ ...params, page: p > 1 ? String(p) : undefined }).filter(([, v]) => v) as [string, string][]);
    const s = q.toString();
    return s ? `${base}?${s}` : base;
  };
  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 && <Link rel="prev" className="btn-ghost btn-sm" href={href(page - 1)}>← Prev</Link>}
      <span className="px-3 text-sm text-muted">Page {page} of {pages}</span>
      {page < pages && <Link rel="next" className="btn-ghost btn-sm" href={href(page + 1)}>Next →</Link>}
    </nav>
  );
}
