"use client";

import { useActionState } from "react";
import type { TrainerProfile } from "@prisma/client";
import { saveTrainerBasics, saveTrainerBody, saveTrainerLocation, saveTrainerPhotos, saveTrainerSkills } from "@/app/actions/trainer";
import { CERTIFICATIONS, LANGUAGES, SPECIALIZATIONS } from "@/lib/constants";
import { ChipGroup } from "../forms/ChipGroup";
import { LocationFields } from "../forms/LocationFields";
import { BodyFields } from "../forms/BodyFields";
import { ImagePicker } from "../forms/ImagePicker";
import { SubmitButton } from "../SubmitButton";
import { FormMessage } from "../FormMessage";

type T = Partial<TrainerProfile> | null;
type Mode = "onboard" | "edit";

function Footer({ mode, last }: { mode: Mode; last?: boolean }) {
  return (
    <div className="flex justify-end pt-2">
      <SubmitButton pendingText="Saving…">{mode === "edit" ? "Save changes" : last ? "Finish & go live" : "Save & continue →"}</SubmitButton>
    </div>
  );
}

export function BasicsForm({ t, mode, defaults }: { t: T; mode: Mode; defaults: { name: string; phone?: string | null; email: string } }) {
  const [state, action] = useActionState(saveTrainerBasics, undefined);
  const dob = t?.dateOfBirth ? new Date(t.dateOfBirth).toISOString().slice(0, 10) : "";
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="mode" value={mode} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="fullName">Full name</label>
          <input className="input" id="fullName" name="fullName" defaultValue={t?.fullName ?? defaults.name} required />
        </div>
        <div>
          <label className="label" htmlFor="gender">Gender</label>
          <select className="input" id="gender" name="gender" defaultValue={t?.gender ?? ""} required>
            <option value="">Select</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="dateOfBirth">Date of birth</label>
          <input className="input" id="dateOfBirth" name="dateOfBirth" type="date" defaultValue={dob} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="headline">Headline</label>
          <input className="input" id="headline" name="headline" maxLength={120} defaultValue={t?.headline ?? ""} placeholder="Certified personal trainer · fat loss & strength specialist" />
        </div>
        <div>
          <label className="label" htmlFor="experienceYears">Experience (years)</label>
          <input className="input" id="experienceYears" name="experienceYears" type="number" min={0} max={50} defaultValue={t?.experienceYears ?? 0} required />
        </div>
        <div>
          <label className="label" htmlFor="instagram">Instagram (optional)</label>
          <input className="input" id="instagram" name="instagram" defaultValue={t?.instagram ?? ""} placeholder="@yourhandle" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Mobile number</label>
          <input className="input" id="phone" name="phone" inputMode="numeric" maxLength={10} defaultValue={t?.phone ?? defaults.phone ?? ""} required />
        </div>
        <div>
          <label className="label" htmlFor="whatsapp">WhatsApp (if different)</label>
          <input className="input" id="whatsapp" name="whatsapp" inputMode="numeric" maxLength={10} defaultValue={t?.whatsapp ?? ""} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="contactEmail">Contact email</label>
          <input className="input" id="contactEmail" name="contactEmail" type="email" defaultValue={t?.contactEmail ?? defaults.email} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="bio">About you</label>
          <textarea className="input min-h-28" id="bio" name="bio" maxLength={2000} defaultValue={t?.bio ?? ""} placeholder="Your training style, achievements, clients you've transformed…" />
        </div>
      </div>
      <div>
        <span className="label">Languages you speak</span>
        <ChipGroup name="languages" options={LANGUAGES} selected={t?.languages ?? ["Hindi", "English"]} />
      </div>
      <FormMessage state={state} />
      <Footer mode={mode} />
    </form>
  );
}

export function LocationForm({ t, mode }: { t: T; mode: Mode }) {
  const [state, action] = useActionState(saveTrainerLocation, undefined);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="mode" value={mode} />
      <p className="text-sm text-muted">Gyms search trainers by area, city and state. Add the area where you want to work.</p>
      <LocationFields value={t ?? {}} />
      <FormMessage state={state} />
      <Footer mode={mode} />
    </form>
  );
}

export function BodyForm({ t, mode }: { t: T; mode: Mode }) {
  const [state, action] = useActionState(saveTrainerBody, undefined);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="mode" value={mode} />
      <BodyFields value={t ?? {}} />
      <FormMessage state={state} />
      <Footer mode={mode} />
    </form>
  );
}

export function SkillsForm({ t, mode }: { t: T; mode: Mode }) {
  const [state, action] = useActionState(saveTrainerSkills, undefined);
  const others = (t?.certifications ?? []).filter((c) => !CERTIFICATIONS.includes(c)).join(", ");
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="mode" value={mode} />
      <div>
        <span className="label">Specializations</span>
        <ChipGroup name="specializations" options={SPECIALIZATIONS} selected={t?.specializations ?? []} />
      </div>
      <div>
        <span className="label">Certifications</span>
        <ChipGroup name="certifications" options={CERTIFICATIONS} selected={t?.certifications ?? []} />
        <input className="input mt-3" name="otherCerts" defaultValue={others} placeholder="Other certifications, comma separated" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="preferredType">Looking for</label>
          <select className="input" id="preferredType" name="preferredType" defaultValue={t?.preferredType ?? "FULL_TIME"}>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="FREELANCE">Freelance / PT</option>
            <option value="CONTRACT">Contract</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="expectedSalaryMin">Expected salary from (₹/mo)</label>
          <input className="input" id="expectedSalaryMin" name="expectedSalaryMin" type="number" step="500" defaultValue={t?.expectedSalaryMin ?? ""} placeholder="20000" />
        </div>
        <div>
          <label className="label" htmlFor="expectedSalaryMax">to (₹/mo)</label>
          <input className="input" id="expectedSalaryMax" name="expectedSalaryMax" type="number" step="500" defaultValue={t?.expectedSalaryMax ?? ""} placeholder="35000" />
        </div>
      </div>
      <FormMessage state={state} />
      <Footer mode={mode} />
    </form>
  );
}

export function PhotosForm({ t, mode }: { t: T; mode: Mode }) {
  const [state, action] = useActionState(saveTrainerPhotos, undefined);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="mode" value={mode} />
      <ImagePicker name="profilePhoto" label="Profile photo" current={t?.profilePhoto} round hint="A clear, well-lit face photo. This is the first thing gyms see." />
      <ImagePicker name="physique" multiple label="Physique photos (up to 8)" hint="Front, side and back poses work best. Photos are compressed automatically for fast loading." />
      <FormMessage state={state} />
      <Footer mode={mode} last />
    </form>
  );
}
