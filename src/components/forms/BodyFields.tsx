"use client";

import { useState } from "react";
import { bmiLabel, computeBmi, cmToFeet } from "@/lib/format";

type Body = { heightCm?: number | null; weightKg?: number | null; bodyFatPct?: number | null; chestIn?: number | null; waistIn?: number | null; bicepsIn?: number | null };

export function BodyFields({ value = {} }: { value?: Body }) {
  const [h, setH] = useState(value.heightCm ? String(value.heightCm) : "");
  const [w, setW] = useState(value.weightKg ? String(value.weightKg) : "");
  const bmi = computeBmi(Number(h), Number(w));
  const field = (name: keyof Body, label: string, placeholder: string) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input className="input" id={name} name={name} type="number" step="0.1" inputMode="decimal" defaultValue={value[name] ?? ""} placeholder={placeholder} />
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="heightCm">Height (cm)</label>
          <input className="input" id="heightCm" name="heightCm" type="number" step="0.1" inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} placeholder="178" required />
          {h && <p className="mt-1 text-xs text-muted">{cmToFeet(Number(h))}</p>}
        </div>
        <div>
          <label className="label" htmlFor="weightKg">Weight (kg)</label>
          <input className="input" id="weightKg" name="weightKg" type="number" step="0.1" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} placeholder="78" required />
        </div>
      </div>
      <div className="flex items-center justify-between rounded-2xl border border-brand/30 bg-brand/5 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Your BMI (auto)</p>
          <p className="h-display text-3xl text-brand">{bmi ?? "—"}</p>
        </div>
        <p className="text-sm text-soft">{bmiLabel(bmi)}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        {field("bodyFatPct", "Body fat %", "12")}
        {field("chestIn", "Chest (in)", "42")}
        {field("waistIn", "Waist (in)", "30")}
        {field("bicepsIn", "Biceps (in)", "16")}
      </div>
      <p className="text-xs text-muted">Body fat and measurements are optional but make your profile stand out to gyms.</p>
    </div>
  );
}
