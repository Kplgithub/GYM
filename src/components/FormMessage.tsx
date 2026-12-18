export function FormMessage({ state }: { state?: { error?: string; ok?: string } }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <p role="status" className={`rounded-xl px-3.5 py-2.5 text-sm ${state.error ? "bg-red-500/10 text-red-600 ring-1 ring-red-500/30" : "bg-brand/10 text-brand ring-1 ring-brand/30"}`}>
      {state.error ?? state.ok}
    </p>
  );
}
