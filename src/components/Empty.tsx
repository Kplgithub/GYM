import Link from "next/link";

export function Empty({ title, text, href, cta }: { title: string; text?: string; href?: string; cta?: string }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-2xl">🏋️</div>
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="max-w-md text-sm text-muted">{text}</p>}
      {href && cta && (
        <Link href={href} className="btn-primary btn-sm mt-2">
          {cta}
        </Link>
      )}
    </div>
  );
}
