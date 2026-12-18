"use client";

import { useState } from "react";
import { Search, MapPin } from "lucide-react";

export function HeroSearch() {
  const [mode, setMode] = useState<"jobs" | "trainers">("jobs");
  return (
    <div className="w-full max-w-xl">
      <div className="mb-3 inline-flex rounded-full border border-line bg-coal p-1 text-sm">
        {(["jobs", "trainers"] as const).map((m) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-full px-4 py-1.5 font-semibold transition ${mode === m ? "bg-fg text-white" : "text-muted hover:text-fg"}`}>
            {m === "jobs" ? "I want a job" : "I want to hire"}
          </button>
        ))}
      </div>
      <form action={`/${mode}`} className="flex flex-col gap-2 rounded-3xl border border-line bg-coal/90 p-2 shadow-2xl shadow-slate-900/10 sm:flex-row sm:rounded-full">
        <label className="flex flex-1 items-center gap-2 px-4">
          <Search size={18} className="shrink-0 text-muted" />
          <input name="q" className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400" placeholder={mode === "jobs" ? "Personal trainer, yoga, zumba…" : "Trainer name or skill"} />
        </label>
        <label className="flex flex-1 items-center gap-2 border-t border-line px-4 sm:border-l sm:border-t-0">
          <MapPin size={18} className="shrink-0 text-muted" />
          <input name="city" className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400" placeholder="City e.g. Mumbai" />
        </label>
        <button className="btn-primary px-7 py-3">Search</button>
      </form>
    </div>
  );
}
