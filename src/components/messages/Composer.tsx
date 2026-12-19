"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { SendHorizontal } from "lucide-react";
import { sendMessage } from "@/app/actions/messages";

export function Composer({ conversationId }: { conversationId: string }) {
  const [state, action, pending] = useActionState(sendMessage, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      form.current?.reset();
      form.current?.querySelector("textarea")?.focus();
    }
  }, [state]);
  return (
    <form ref={form} action={action} className="flex items-end gap-2 border-t border-line bg-white p-3 sm:p-4">
      <input type="hidden" name="conversationId" value={conversationId} />
      <textarea
        name="body"
        rows={1}
        maxLength={2000}
        required
        placeholder="Write a message…"
        className="input max-h-40 min-h-11 flex-1 resize-none py-2.5"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            form.current?.requestSubmit();
          }
        }}
      />
      <button disabled={pending} className="btn-primary h-11 w-11 shrink-0 !p-0" aria-label="Send"><SendHorizontal size={18} /></button>
      {state?.error && <p className="absolute -top-8 left-4 text-xs text-red-600">{state.error}</p>}
    </form>
  );
}

/** Re-fetches the chat every few seconds while the tab is visible, so new messages appear. */
export function AutoRefresh({ every = 5000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && router.refresh(), every);
    return () => clearInterval(t);
  }, [router, every]);
  return null;
}

/** Keeps the newest message in view. */
export function ScrollToEnd({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "end" });
  }, [count]);
  return <div ref={ref} />;
}
