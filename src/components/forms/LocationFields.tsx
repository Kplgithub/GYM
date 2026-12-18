"use client";

import { useState } from "react";
import { INDIA, STATES } from "@/lib/india";

type Loc = { country?: string | null; state?: string | null; city?: string | null; area?: string | null; pincode?: string | null };

export function LocationFields({ value = {}, requireArea = true, showPincode = true }: { value?: Loc; requireArea?: boolean; showPincode?: boolean }) {
  const [state, setState] = useState(value.state ?? "");
  const cities = INDIA[state] ?? [];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="country">Country</label>
        <input className="input" id="country" name="country" defaultValue={value.country ?? "India"} />
      </div>
      <div>
        <label className="label" htmlFor="state">State / UT</label>
        <select className="input" id="state" name="state" value={state} onChange={(e) => setState(e.target.value)} required>
          <option value="">Select state</option>
          {STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="city">City</label>
        <input className="input" id="city" name="city" list="city-list" defaultValue={value.city ?? ""} placeholder={cities[0] ? `e.g. ${cities[0]}` : "City"} required autoComplete="address-level2" />
        <datalist id="city-list">
          {cities.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>
      <div>
        <label className="label" htmlFor="area">Area / Locality</label>
        <input className="input" id="area" name="area" defaultValue={value.area ?? ""} placeholder="e.g. Andheri West" required={requireArea} />
      </div>
      {showPincode && (
        <div>
          <label className="label" htmlFor="pincode">Pincode</label>
          <input className="input" id="pincode" name="pincode" inputMode="numeric" maxLength={6} defaultValue={value.pincode ?? ""} placeholder="400053" />
        </div>
      )}
    </div>
  );
}
