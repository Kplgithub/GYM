"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LocateFixed, Loader2, MapPin } from "lucide-react";

const KEY = "gh_loc_ok";

/** Asks for the browser location once and puts it in the URL (?lat=&lng=) so the server sorts nearest first. */
export function NearMe({ fallback }: { fallback?: string | null }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const active = sp.has("lat") && sp.has("lng");
  const [state, setState] = useState<"idle" | "asking" | "denied">("idle");

  const locate = () => {
    if (!("geolocation" in navigator)) return setState("denied");
    setState("asking");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        localStorage.setItem(KEY, "1");
        const q = new URLSearchParams(sp.toString());
        q.set("lat", pos.coords.latitude.toFixed(4));
        q.set("lng", pos.coords.longitude.toFixed(4));
        q.delete("page");
        router.replace(`${path}?${q.toString()}`, { scroll: false });
        setState("idle");
      },
      () => {
        localStorage.removeItem(KEY);
        setState("denied");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 }
    );
  };

  // If the user allowed location before, refresh it silently.
  useEffect(() => {
    if (active || localStorage.getItem(KEY) !== "1") return;
    const t = setTimeout(locate, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (active)
    return (
      <div className="flex items-center gap-2 rounded-2xl bg-work/10 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-work/25">
        <LocateFixed size={16} className="text-work" /> Showing the nearest first, based on your location.
      </div>
    );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-line">
      <p className="flex items-center gap-2 text-soft">
        <MapPin size={16} className="shrink-0 text-brand" />
        {state === "denied"
          ? "Location is blocked. Allow it in your browser settings to see the nearest first."
          : fallback
            ? `Sorted by distance from ${fallback}. Allow location for exact nearby results.`
            : "Allow location to see the nearest first."}
      </p>
      <button type="button" onClick={locate} disabled={state === "asking"} className="btn-primary btn-sm">
        {state === "asking" ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />} Use my location
      </button>
    </div>
  );
}
