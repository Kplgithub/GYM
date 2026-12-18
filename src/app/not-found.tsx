import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grain grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="h-display text-8xl text-brand">404</p>
        <h1 className="mt-2 text-2xl font-bold">This page skipped leg day.</h1>
        <p className="mt-2 text-muted">The page you&apos;re looking for doesn&apos;t exist or is no longer available.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn-primary">Go home</Link>
          <Link href="/jobs" className="btn-ghost">Browse jobs</Link>
        </div>
      </div>
    </div>
  );
}
