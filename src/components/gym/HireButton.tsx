"use client";

import { useState } from "react";
import { BadgeCheck, X } from "lucide-react";
import { hireTrainer } from "@/app/actions/messages";
import { SubmitButton } from "../SubmitButton";

/** "Mark as hired" with a confirm step: hiring ends the trainer's plan and removes open to work. */
export function HireButton({ trainerId, name, small }: { trainerId: string; name: string; small?: boolean }) {
  const [ask, setAsk] = useState(false);
  if (!ask)
    return (
      <button type="button" onClick={() => setAsk(true)} className={`btn-ghost ${small ? "btn-sm" : ""}`}>
        <BadgeCheck size={16} className="text-work" /> Mark as hired
      </button>
    );
  return (
    <form action={hireTrainer} className="flex w-full flex-wrap items-center gap-2 rounded-2xl bg-work/10 p-3 text-sm ring-1 ring-work/25">
      <input type="hidden" name="trainerId" value={trainerId} />
      <p className="min-w-0 flex-1 text-emerald-900">Hire {name}? Their profile leaves &quot;Open to work&quot; and other gyms stop seeing it.</p>
      <SubmitButton className="btn-sm inline-flex items-center gap-1.5 rounded-full bg-work px-4 py-2 font-semibold text-white" pendingText="Saving…">Yes, hired</SubmitButton>
      <button type="button" onClick={() => setAsk(false)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-white" aria-label="Cancel"><X size={15} /></button>
    </form>
  );
}
