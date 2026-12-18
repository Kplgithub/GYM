"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Building2, Dumbbell, KeyRound, Pencil, Smartphone } from "lucide-react";
import { loginAction, sendOtpAction, signupAction, type OtpState } from "@/app/actions/auth";
import { SubmitButton } from "./SubmitButton";
import { FormMessage } from "./FormMessage";

/** Mobile number + OTP fields shared by login and signup. */
function MobileOtp({ purpose, onSent }: { purpose: "LOGIN" | "SIGNUP"; onSent: (sent: boolean) => void }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<OtpState>();
  const [wait, setWait] = useState(0);
  const [pending, start] = useTransition();
  const otpRef = useRef<HTMLInputElement>(null);
  const sent = !!otp?.sent;

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = () =>
    start(async () => {
      const r = await sendOtpAction(purpose, phone);
      setOtp(r);
      onSent(!!r?.sent);
      if (r?.sent) {
        setWait(r.retryIn ?? 30);
        setTimeout(() => otpRef.current?.focus(), 50);
      }
    });

  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="phone">Mobile number</label>
        <div className="flex gap-2">
          <div className={`flex flex-1 items-center rounded-xl border border-line bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 ${sent ? "bg-slate-50" : ""}`}>
            <span className="flex items-center gap-1.5 border-r border-line px-3 text-sm font-semibold text-soft"><Smartphone size={15} className="text-muted" /> +91</span>
            <input
              id="phone"
              name="phone"
              className="w-full bg-transparent px-3 py-3 text-sm outline-none"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              placeholder="98XXXXXXXX"
              required
              readOnly={sent}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !sent) {
                  e.preventDefault();
                  send();
                }
              }}
            />
          </div>
          {sent ? (
            <button type="button" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-sm font-semibold text-soft transition hover:border-brand hover:text-brand" onClick={() => { setOtp(undefined); onSent(false); }} aria-label="Change number">
              <Pencil size={15} /> <span className="hidden sm:inline">Change</span>
            </button>
          ) : (
            <button type="button" className="btn-primary shrink-0" disabled={pending || phone.length !== 10} onClick={send}>
              {pending ? "Sending…" : "Send OTP"}
            </button>
          )}
        </div>
      </div>

      {otp?.error && <FormMessage state={{ error: otp.error }} />}

      {sent && (
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="otp">Enter OTP</label>
            <button type="button" className="text-xs font-semibold text-brand disabled:text-muted" disabled={wait > 0 || pending} onClick={send}>
              {wait > 0 ? `Resend in ${wait}s` : "Resend OTP"}
            </button>
          </div>
          <div className="relative">
            <KeyRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              ref={otpRef}
              id="otp"
              name="otp"
              className="input pl-10 text-lg font-bold tracking-[0.5em]"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              placeholder="••••••"
              required
            />
          </div>
          <p className="mt-1.5 text-xs text-muted">Sent by SMS to +91 {otp?.phone}. Valid for 5 minutes.</p>
          {otp?.testCode && (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">
              Test mode (no SMS provider set): your OTP is <b data-testid="test-otp" className="tracking-widest">{otp.testCode}</b>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, undefined);
  const [sent, setSent] = useState(false);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <MobileOtp purpose="LOGIN" onSent={setSent} />
      <FormMessage state={state} />
      {sent && <SubmitButton className="btn-primary w-full" pendingText="Verifying…">Verify &amp; log in</SubmitButton>}
      <p className="text-center text-sm text-muted">
        New here? <Link className="link" href="/signup">Create a free account</Link>
      </p>
    </form>
  );
}

export function SignupForm({ defaultRole }: { defaultRole: "TRAINER" | "GYM" }) {
  const [state, action] = useActionState(signupAction, undefined);
  const [role, setRole] = useState(defaultRole);
  const [sent, setSent] = useState(false);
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
      <div>
        <label className="label" htmlFor="email">Email <span className="font-normal text-muted">(optional)</span></label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" />
      </div>
      <MobileOtp purpose="SIGNUP" onSent={setSent} />
      <FormMessage state={state} />
      {sent && <SubmitButton className="btn-primary w-full" pendingText="Creating account…">Verify &amp; create account</SubmitButton>}
      <p className="text-center text-xs text-muted">
        By joining you agree to our <Link className="link" href="/terms">Terms</Link> and <Link className="link" href="/privacy">Privacy policy</Link>.
      </p>
      <p className="text-center text-sm text-muted">
        Already registered? <Link className="link" href="/login">Log in</Link>
      </p>
    </form>
  );
}
