import { SlidersHorizontal } from "lucide-react";
import { STATES } from "@/lib/india";
import { slugify } from "@/lib/slug";
import { ROLE_TYPES, SPECIALIZATIONS } from "@/lib/constants";

type Vals = Record<string, string | undefined>;

export function TrainerFilters({ v, action = "/trainers" }: { v: Vals; action?: string }) {
  return (
    <form action={action} className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-7">
      <input className="input lg:col-span-2" name="q" defaultValue={v.q} placeholder="Search by name or skill" />
      <StateSelect value={v.state} />
      <input className="input" name="city" defaultValue={v.city} placeholder="City" />
      <select className="input" name="spec" defaultValue={v.spec ?? ""}>
        <option value="">All specializations</option>
        {SPECIALIZATIONS.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select className="input" name="gender" defaultValue={v.gender ?? ""}>
        <option value="">Any gender</option>
        <option value="MALE">Male</option>
        <option value="FEMALE">Female</option>
      </select>
      <div className="flex items-center gap-2">
        <label className="flex flex-1 items-center gap-2 text-sm text-soft">
          <input type="checkbox" name="open" value="1" defaultChecked={v.open === "1"} className="h-4 w-4 accent-brand" /> Open to work
        </label>
        <button className="btn-primary btn-sm" aria-label="Apply filters"><SlidersHorizontal size={14} /> Go</button>
      </div>
    </form>
  );
}

export function JobFilters({ v, action = "/jobs" }: { v: Vals; action?: string }) {
  return (
    <form action={action} className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
      <input className="input lg:col-span-2" name="q" defaultValue={v.q} placeholder="Job title or gym name" />
      <StateSelect value={v.state} />
      <input className="input" name="city" defaultValue={v.city} placeholder="City" />
      <select className="input" name="role" defaultValue={v.role ?? ""}>
        <option value="">All roles</option>
        {ROLE_TYPES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <div className="flex gap-2">
        <select className="input" name="type" defaultValue={v.type ?? ""}>
          <option value="">Any type</option>
          <option value="FULL_TIME">Full-time</option>
          <option value="PART_TIME">Part-time</option>
          <option value="FREELANCE">Freelance</option>
          <option value="CONTRACT">Contract</option>
        </select>
        <button className="btn-primary btn-sm" aria-label="Apply filters"><SlidersHorizontal size={14} /></button>
      </div>
    </form>
  );
}

function StateSelect({ value }: { value?: string }) {
  return (
    <select className="input" name="state" defaultValue={value ? slugify(value) : ""}>
      <option value="">All states</option>
      {STATES.map((s) => <option key={s} value={slugify(s)}>{s}</option>)}
    </select>
  );
}
