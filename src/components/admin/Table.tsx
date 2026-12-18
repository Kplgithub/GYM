import Link from "next/link";

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="h-display text-2xl sm:text-3xl">{title}</h1>
        {sub && <p className="text-sm text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-line bg-slate-50 text-xs uppercase tracking-wider text-muted">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line/70 [&>tr:hover]:bg-slate-50/70">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
}

export function Pill({ on, yes, no }: { on: boolean; yes: string; no: string }) {
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${on ? "bg-brand/15 text-brand" : "bg-fg/5 text-muted"}`}>{on ? yes : no}</span>;
}

export function ActionBtn({ action, id, op, label, extra, danger }: { action: (fd: FormData) => Promise<void>; id: string; op?: string; label: string; extra?: Record<string, string>; danger?: boolean }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {op && <input type="hidden" name="op" value={op} />}
      {extra && Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button className={`rounded-lg px-2 py-1 text-xs font-medium ${danger ? "text-red-600 hover:bg-red-50" : "text-brand hover:bg-brand/10"}`}>{label}</button>
    </form>
  );
}

export function SearchBox({ q, action, children }: { q?: string; action: string; children?: React.ReactNode }) {
  return (
    <form action={action} className="flex flex-wrap gap-2">
      <input name="q" defaultValue={q} placeholder="Search…" className="input w-56" />
      {children}
      <button className="btn-ghost btn-sm">Filter</button>
    </form>
  );
}

export function AdminPager({ page, pages, base, q }: { page: number; pages: number; base: string; q: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => `${base}?${new URLSearchParams({ ...Object.fromEntries(Object.entries(q).filter(([, v]) => v) as [string, string][]), page: String(p) })}`;
  return (
    <div className="mt-4 flex items-center justify-end gap-2 text-sm">
      {page > 1 && <Link href={href(page - 1)} className="btn-ghost btn-sm">Prev</Link>}
      <span className="text-muted">{page} / {pages}</span>
      {page < pages && <Link href={href(page + 1)} className="btn-ghost btn-sm">Next</Link>}
    </div>
  );
}
