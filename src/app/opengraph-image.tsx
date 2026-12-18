import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — Gym trainer jobs & hiring`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0a0a0c", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 800 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#d4ff3a" }} />
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 900, lineHeight: 1 }}>
          <span>Where gyms hire</span>
          <span style={{ color: "#d4ff3a" }}>trainers.</span>
        </div>
        <div style={{ fontSize: 30, color: "#9a9aa6" }}>Gym trainer jobs · Hire personal trainers · All over India</div>
      </div>
    ),
    size
  );
}
