"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) return <div className="aspect-[4/5] rounded-3xl bg-slate-100" />;
  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-slate-100">
        <Image src={images[active]} alt={`${name} — photo ${active + 1}`} fill priority unoptimized sizes="(max-width: 1024px) 100vw, 560px" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button key={src} onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`} className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${i === active ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}>
              <Image src={src} alt="" fill unoptimized sizes="100px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
