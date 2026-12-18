"use client";

import { useActionState } from "react";
import type { Job } from "@prisma/client";
import { saveJob } from "@/app/actions/gym";
import { ROLE_TYPES } from "@/lib/constants";
import { LocationFields } from "../forms/LocationFields";
import { SubmitButton } from "../SubmitButton";
import { FormMessage } from "../FormMessage";

export function JobForm({ job, defaults, priceNote }: { job?: Job | null; defaults: { state?: string | null; city?: string | null; area?: string | null }; priceNote?: string }) {
  const [state, action] = useActionState(saveJob, undefined);
  const loc = job ?? defaults;
  return (
    <form action={action} className="space-y-6">
      {job && <input type="hidden" name="id" value={job.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Job title</label>
          <input className="input" id="title" name="title" defaultValue={job?.title ?? ""} placeholder="Personal Trainer (Male) — Morning shift" required />
        </div>
        <div>
          <label className="label" htmlFor="roleType">Role</label>
          <select className="input" id="roleType" name="roleType" defaultValue={job?.roleType ?? "Personal Trainer"}>
            {ROLE_TYPES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="employmentType">Type</label>
          <select className="input" id="employmentType" name="employmentType" defaultValue={job?.employmentType ?? "FULL_TIME"}>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="FREELANCE">Freelance</option>
            <option value="CONTRACT">Contract</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="salaryMin">Salary from (₹/month)</label>
          <input className="input" id="salaryMin" name="salaryMin" type="number" step="500" defaultValue={job?.salaryMin ?? ""} placeholder="18000" />
        </div>
        <div>
          <label className="label" htmlFor="salaryMax">Salary to (₹/month)</label>
          <input className="input" id="salaryMax" name="salaryMax" type="number" step="500" defaultValue={job?.salaryMax ?? ""} placeholder="30000" />
        </div>
        <div>
          <label className="label" htmlFor="experienceMin">Min. experience (years)</label>
          <input className="input" id="experienceMin" name="experienceMin" type="number" min={0} defaultValue={job?.experienceMin ?? 0} />
        </div>
        <div>
          <label className="label" htmlFor="openings">Openings</label>
          <input className="input" id="openings" name="openings" type="number" min={1} defaultValue={job?.openings ?? 1} />
        </div>
        <div>
          <label className="label" htmlFor="genderPref">Gender preference</label>
          <select className="input" id="genderPref" name="genderPref" defaultValue={job?.genderPref ?? ""}>
            <option value="">Any</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="shiftTiming">Shift timing</label>
          <input className="input" id="shiftTiming" name="shiftTiming" defaultValue={job?.shiftTiming ?? ""} placeholder="6 AM – 12 PM" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">Job description</label>
          <textarea className="input min-h-36" id="description" name="description" defaultValue={job?.description ?? ""} placeholder="What the trainer will do, who they'll train, growth, incentives…" required />
        </div>
        <div>
          <label className="label" htmlFor="requirements">Requirements (one per line)</label>
          <textarea className="input min-h-28" id="requirements" name="requirements" defaultValue={job?.requirements.join("\n") ?? ""} placeholder={"Certified (ACE / K11 / ISSA)\nGood communication\nFit physique"} />
        </div>
        <div>
          <label className="label" htmlFor="benefits">Benefits (one per line)</label>
          <textarea className="input min-h-28" id="benefits" name="benefits" defaultValue={job?.benefits.join("\n") ?? ""} placeholder={"PT incentives\nFree gym access\nSupplement discount"} />
        </div>
      </div>
      <div>
        <h2 className="mb-3 font-bold">Job location</h2>
        <LocationFields value={loc} requireArea={false} showPincode={false} />
      </div>
      {priceNote && <p className="rounded-xl bg-brand/10 px-4 py-3 text-sm text-brand ring-1 ring-brand/30">{priceNote}</p>}
      <FormMessage state={state} />
      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">{job ? "Save job" : "Continue"}</SubmitButton>
      </div>
    </form>
  );
}
