export function InfoPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="h-display text-4xl sm:text-5xl">{title}</h1>
      {updated && <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>}
      <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-soft [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-fg [&_li]:ml-5 [&_li]:list-disc [&_a]:text-brand">{children}</div>
    </div>
  );
}
