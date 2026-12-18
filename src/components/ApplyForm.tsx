"use client";

import { useActionState } from "react";
import { applyToJob } from "@/app/actions/trainer";
import { SubmitButton } from "./SubmitButton";
import { FormMessage } from "./FormMessage";

export function ApplyForm({ jobId }: { jobId: string }) {
  const [state, action] = useActionState(applyToJob, undefined);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="jobId" value={jobId} />
      <textarea name="coverNote" maxLength={1000} className="input min-h-24" placeholder="Short note to the gym (optional): why you're a great fit, availability…" />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pendingText="Applying…">Apply now</SubmitButton>
    </form>
  );
}
