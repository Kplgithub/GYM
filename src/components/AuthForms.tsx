"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Dumbbell, Building2 } from "lucide-react";
import { loginAction, signupAction } from "@/app/actions/auth";
import { SubmitButton } from "./SubmitButton";
import { FormMessage } from "./FormMessage";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Log in</SubmitButton>
      <p className="text-center text-sm text-muted">
        New here? <Link className="link" href="/signup">Create a free account</Link>
      </p>
    </form>
  );
}

export function SignupForm({ defaultRole }: { defaultRole: "TRAINER" | "GYM" }) {
  const [state, action] = useActionState(signupAction, undefined);
  const [role, setRole] = useState(defaultRole);
  const opt = (r: "TRAINER" | "GYM", title: string, sub: string, Icon: typeof Dumbbell) => (
    <button
      type="button"
      onClick={() => setRole(r)}
      aria-pressed={role === r}
      className={`flex flex-1 flex-col items-start gap-1 rounded-2xl border p-4 text-left transition ${role === r ? "border-brand bg-brand/10" : "border-line hover:border-slate-400"}`}
    >
      <Icon size={20} className={role === r ? "text-brand" : "text-muted"} />
      <span className="font-semibold">{title}</span>
      <span className="text-xs text-muted">{sub}</span>
    </button>
  );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="role" value={role} />
      <div className="flex gap-3">
        {opt("TRAINER", "I'm a trainer", "Find gym jobs", Dumbbell)}
        {opt("GYM", "I'm a gym", "Hire trainers", Building2)}
      </div>
      <div>
        <label className="label" htmlFor="name">{role === "GYM" ? "Your name (owner / manager)" : "Full name"}</label>
        <input className="input" id="name" name="name" autoComplete="name" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="phone">Mobile number</label>
          <input className="input" id="phone" name="phone" inputMode="numeric" maxLength={10} placeholder="98XXXXXXXX" autoComplete="tel-national" required />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input className="input" id="password" name="password" type="password" minLength={8} autoComplete="new-password" required />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Create free account</SubmitButton>
      <p className="text-center text-sm text-muted">
        Already registered? <Link className="link" href="/login">Log in</Link>
      </p>
    </form>
  );
}
