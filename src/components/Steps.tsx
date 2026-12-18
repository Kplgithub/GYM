import Link from "next/link";
import { Check } from "lucide-react";

export function Steps({ steps, current, maxReached, hrefFor }: { steps: string[]; current: number; maxReached: number; hrefFor: (n: number) => string }) {
  return (
    <ol className="mb-8 flex gap-2 overflow-x-auto pb-1">
      {steps.map((s, i) => {
        const n = i + 1;
        const done = n < maxReached && n !== current;
        const reachable = n <= maxReached;
        const inner = (
          <span className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold ${n === current ? "border-brand bg-brand text-white" : done ? "border-brand/40 text-brand" : "border-line text-muted"}`}>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-fg/[.03] text-[10px]">{done ? <Check size={12} /> : n}</span>
            {s}
          </span>
        );
        return <li key={s}>{reachable ? <Link href={hrefFor(n)}>{inner}</Link> : inner}</li>;
      })}
    </ol>
  );
}
