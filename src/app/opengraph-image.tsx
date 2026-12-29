import { ImageResponse } from "next/og";

export const alt = "IsWhatIs — Real local LLM speeds on real hardware";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#07090d",
          color: "#f3f6fb",
          padding: "64px",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 6, textTransform: "uppercase", color: "#3dff9a" }}>
          iswhatis.org
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1 }}>IsWhatIs</div>
          <div style={{ fontSize: 36, lineHeight: 1.3, maxWidth: 900, color: "#d5dce8" }}>
            Real local LLM speeds on real hardware. No hype—just what actually runs.
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#3dff9a" }}>Under 10B · sourced tok/s</div>
      </div>
    ),
    { ...size },
  );
}
