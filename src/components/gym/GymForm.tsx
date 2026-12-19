"use client";

import { useActionState } from "react";
import type { GymProfile } from "@prisma/client";
import { saveGymProfile } from "@/app/actions/gym";
import { FACILITIES } from "@/lib/constants";
import { ChipGroup } from "../forms/ChipGroup";
import { LocationFields } from "../forms/LocationFields";
import { PinLocation } from "../forms/PinLocation";
import { ImagePicker } from "../forms/ImagePicker";
import { SubmitButton } from "../SubmitButton";
import { FormMessage } from "../FormMessage";

export function GymForm({ g, mode, defaults }: { g: GymProfile | null; mode: "onboard" | "edit"; defaults: { name: string; phone?: string | null; email: string } }) {
  const [state, action] = useActionState(saveGymProfile, undefined);
  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="mode" value={mode} />
      <section className="space-y-4">
        <h2 className="font-bold">Gym details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="name">Gym name</label>
            <input className="input" id="name" name="name" defaultValue={g?.name ?? ""} placeholder="Iron Paradise Fitness" required />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">About the gym</label>
            <textarea className="input min-h-28" id="description" name="description" defaultValue={g?.description ?? ""} placeholder="Equipment, vibe, members, what makes you a great place to work…" />
          </div>
          <div>
            <label className="label" htmlFor="memberCount">Active members (approx.)</label>
            <input className="input" id="memberCount" name="memberCount" type="number" defaultValue={g?.memberCount ?? ""} />
          </div>
          <div>
            <label className="label" htmlFor="establishedYear">Established year</label>
            <input className="input" id="establishedYear" name="establishedYear" type="number" min={1950} max={2100} defaultValue={g?.establishedYear ?? ""} />
          </div>
        </div>
        <div>
          <span className="label">Facilities</span>
          <ChipGroup name="facilities" options={FACILITIES} selected={g?.facilities ?? []} />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-bold">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="contactName">Contact person</label>
            <input className="input" id="contactName" name="contactName" defaultValue={g?.contactName ?? defaults.name} required />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input className="input" id="phone" name="phone" inputMode="numeric" maxLength={10} defaultValue={g?.phone ?? defaults.phone ?? ""} required />
          </div>
          <div>
            <label className="label" htmlFor="contactEmail">Email</label>
            <input className="input" id="contactEmail" name="contactEmail" type="email" defaultValue={g?.contactEmail ?? defaults.email} required />
          </div>
          <div>
            <label className="label" htmlFor="website">Website / Instagram</label>
            <input className="input" id="website" name="website" defaultValue={g?.website ?? ""} />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-bold">Location</h2>
        <div>
          <label className="label" htmlFor="address">Full address</label>
          <input className="input" id="address" name="address" defaultValue={g?.address ?? ""} placeholder="Shop no., building, street" required />
        </div>
        <LocationFields value={g ?? {}} />
        <PinLocation lat={g?.lat} lng={g?.lng} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <ImagePicker name="logo" label="Logo" current={g?.logo} />
        <ImagePicker name="coverPhoto" label="Gym photo (cover)" current={g?.coverPhoto} />
      </section>

      <FormMessage state={state} />
      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">{mode === "edit" ? "Save changes" : "Complete registration"}</SubmitButton>
      </div>
    </form>
  );
}
