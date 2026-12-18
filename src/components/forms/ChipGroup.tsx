/** Pill style multi-select using plain checkboxes. Works without JS. */
export function ChipGroup({ name, options, selected = [] }: { name: string; options: string[]; selected?: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o} className="cursor-pointer">
          <input type="checkbox" name={name} value={o} defaultChecked={selected.includes(o)} className="peer sr-only" />
          <span className="inline-flex rounded-full border border-line px-3 py-1.5 text-sm text-soft transition peer-checked:border-brand peer-checked:bg-brand/15 peer-checked:text-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50 hover:border-slate-400">
            {o}
          </span>
        </label>
      ))}
    </div>
  );
}
