/** Pill style multi-select using plain checkboxes. Works without JS. */
export function ChipGroup({ name, options, selected = [] }: { name: string; options: string[]; selected?: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o} className="cursor-pointer">
          <input type="checkbox" name={name} value={o} defaultChecked={selected.includes(o)} className="peer sr-only" />
          <span className="inline-flex rounded-full border border-line px-3 py-1.5 text-sm text-soft transition peer-checked:border-lime peer-checked:bg-lime/15 peer-checked:text-lime peer-focus-visible:ring-2 peer-focus-visible:ring-lime/50 hover:border-zinc-500">
            {o}
          </span>
        </label>
      ))}
    </div>
  );
}
