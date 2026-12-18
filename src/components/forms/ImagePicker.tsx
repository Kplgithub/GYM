"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";

export function ImagePicker({ name, multiple, label, hint, current, round }: { name: string; multiple?: boolean; label: string; hint?: string; current?: string | null; round?: boolean }) {
  const [previews, setPreviews] = useState<string[]>(current ? [current] : []);
  return (
    <div>
      <span className="label">{label}</span>
      <label className="group flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl border border-dashed border-line p-4 transition hover:border-lime/60">
        {previews.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p} src={p} alt="" className={`h-20 w-20 object-cover ${round ? "rounded-full" : "rounded-xl"}`} />
        ))}
        <span className="flex items-center gap-2 text-sm text-soft group-hover:text-white">
          <ImagePlus size={18} className="text-lime" /> {previews.length ? "Change" : "Choose"} {multiple ? "photos" : "photo"}
        </span>
        <input
          type="file"
          name={name}
          accept="image/*"
          multiple={multiple}
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) setPreviews(files.map((f) => URL.createObjectURL(f)));
          }}
        />
      </label>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}
