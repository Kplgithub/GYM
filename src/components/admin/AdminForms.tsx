"use client";

import { useActionState } from "react";
import { adminLoginAction } from "@/app/actions/auth";
import { changeAdminPassword, saveSettingsAction } from "@/app/actions/admin";
import type { PricingSettings } from "@/lib/settings";
import { SubmitButton } from "../SubmitButton";
import { FormMessage } from "../FormMessage";

export function AdminLoginForm() {
  const [state, action] = useActionState(adminLoginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Admin email</label>
        <input className="input" id="email" name="email" type="email" required autoComplete="username" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input className="input" id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Sign in</SubmitButton>
    </form>
  );
}

export function SettingsForm({ s }: { s: PricingSettings }) {
  const [state, action] = useActionState(saveSettingsAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <label className="flex cursor-pointer items-start justify-between gap-6 rounded-2xl border border-line p-5">
        <div>
          <p className="font-bold">Pricing enabled</p>
          <p className="text-sm text-muted">
            OFF: everything is free and prices are hidden across the site. ON: trainers need Premium to be listed / apply, gyms pay per job post.
          </p>
        </div>
        <span className="relative mt-1 inline-flex shrink-0">
          <input type="checkbox" name="pricingEnabled" defaultChecked={s.pricingEnabled} className="peer sr-only" />
          <span className="h-7 w-12 rounded-full bg-slate-300 transition peer-checked:bg-brand" />
          <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition peer-checked:translate-x-5 peer-checked:bg-white" />
        </span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="trainerPremiumPrice" label="Trainer premium price (₹)" v={s.trainerPremiumPrice} />
        <Field name="premiumDays" label="Premium validity (days)" v={s.premiumDays} />
        <Field name="jobPostPrice" label="Gym job post price (₹)" v={s.jobPostPrice} />
        <Field name="jobPostDays" label="Job post validity (days)" v={s.jobPostDays} />
      </div>
      <FormMessage state={state} />
      <SubmitButton>Save settings</SubmitButton>
    </form>
  );
}

function Field({ name, label, v }: { name: string; label: string; v: number }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input className="input" id={name} name={name} type="number" min={1} defaultValue={v} required />
    </div>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changeAdminPassword, undefined);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="current">Current password</label>
        <input className="input" id="current" name="current" type="password" required autoComplete="current-password" />
      </div>
      <div>
        <label className="label" htmlFor="next">New password</label>
        <input className="input" id="next" name="next" type="password" minLength={10} required autoComplete="new-password" />
      </div>
      <div className="sm:col-span-2 space-y-3">
        <FormMessage state={state} />
        <SubmitButton className="btn-ghost">Change password</SubmitButton>
      </div>
    </form>
  );
}
