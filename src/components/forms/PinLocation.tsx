"use client";

import { useState } from "react";
import { Check, Loader2, LocateFixed } from "lucide-react";

/** Lets a gym share its exact location so trainers nearby see it first. */
export function PinLocation({ lat, lng }: { lat?: number | null; lng?: number | null }) {
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(lat != null && lng != null ? { lat, lng } : null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pin = () => {
    if (!("geolocation" in navigator)) return setErr("Location is not supported on this device.");
    setBusy(true);
    setErr("");
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }); setBusy(false); },
      () => { setErr("Location permission was denied. You can still save; we will use your city."); setBusy(false); },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-slate-50 p-4 text-sm">
      <input type="hidden" name="lat" value={pos?.lat ?? ""} />
      <input type="hidden" name="lng" value={pos?.lng ?? ""} />
      <div>
        <p className="font-semibold">Gym location on map</p>
        <p className="text-xs text-muted">{pos ? `Pinned at ${pos.lat}, ${pos.lng}. Trainers near you will see your gym first.` : err || "Tap while you are at the gym so nearby trainers see it first."}</p>
      </div>
      <button type="button" onClick={pin} disabled={busy} className={pos ? "btn-ghost btn-sm" : "btn-primary btn-sm"}>
        {busy ? <Loader2 size={14} className="animate-spin" /> : pos ? <Check size={14} className="text-work" /> : <LocateFixed size={14} />} {pos ? "Update pin" : "Use my current location"}
      </button>
    </div>
  );
}
