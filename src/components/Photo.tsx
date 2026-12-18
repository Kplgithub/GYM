import Image from "next/image";

/** Uploaded images are already resized + WebP on upload, so we skip re-optimisation. */
export function Photo({ src, alt, className, priority, sizes }: { src?: string | null; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  if (!src)
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-slate-100 to-slate-200 text-4xl font-black text-slate-400 ${className ?? ""}`} aria-label={alt}>
        {alt.slice(0, 1).toUpperCase()}
      </div>
    );
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <Image src={src} alt={alt} fill unoptimized priority={priority} sizes={sizes ?? "(max-width: 768px) 100vw, 400px"} className="object-cover" />
    </div>
  );
}
