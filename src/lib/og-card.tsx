import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const X_SIZE = { width: 1200, height: 675 };

export async function ogFonts() {
  const dir = join(process.cwd(), "src/fonts");
  const [regular, semibold, bold, mono] = await Promise.all([
    readFile(join(dir, "Inter-Regular-og.ttf")),
    readFile(join(dir, "Inter-SemiBold-og.ttf")),
    readFile(join(dir, "Inter-Bold-og.ttf")),
    readFile(join(dir, "GeistMono-SemiBold-og.ttf")),
  ]);
  return [
    { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: semibold, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Geist Mono", data: mono, weight: 600 as const, style: "normal" as const },
  ];
}

export function OgCard({
  eyebrow,
  title,
  stat,
  label,
  width,
  height,
  bars,
  legend,
}: {
  eyebrow: string;
  title: string;
  stat: string;
  label: string;
  width: number;
  height: number;
  bars?: {
    label: string;
    value: string;
    width: number;
    tone: "win" | "lose" | "mid";
    speedWidth?: number;
    speedValue?: string;
  }[];
  legend?: string;
}) {
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#07090d",
        color: "#f3f6fb",
        padding: "64px 72px",
        fontFamily: "Inter",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: "#3dff9a",
            color: "#04140c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Geist Mono",
            fontSize: 18,
            fontWeight: 600,
          }}
        >
          IW
        </div>
        <div
          style={{
            fontFamily: "Geist Mono",
            fontSize: 22,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#3dff9a",
          }}
        >
          {eyebrow}
        </div>
      </div>
      <div style={{ display: "flex", gap: 36 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, width: bars?.length ? 680 : 980 }}>
          <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <div style={{ fontSize: 48, fontWeight: 700, color: "#3dff9a" }}>{stat}</div>
            <div style={{ fontSize: 26, color: "#d5dce8" }}>{label}</div>
          </div>
        </div>
        {bars?.length ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 360, justifyContent: "center" }}>
            {legend ? (
              <div style={{ fontSize: 18, color: "#a8b4c6" }}>{legend}</div>
            ) : null}
            {bars.map((bar) => (
              <div key={bar.label} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#d5dce8" }}>
                  <span>{bar.label}</span>
                  <span>{bar.speedValue ? `${bar.speedValue} · ${bar.value}` : bar.value}</span>
                </div>
                {bar.speedWidth != null ? (
                  <div style={{ display: "flex", height: 12, background: "#121722", borderRadius: 8 }}>
                    <div
                      style={{
                        width: `${Math.max(bar.speedWidth, 8)}%`,
                        background: bar.tone === "win" ? "#9dffd0" : "#c5d6cc",
                        borderRadius: 8,
                      }}
                    />
                  </div>
                ) : null}
                <div style={{ display: "flex", height: bar.speedWidth != null ? 16 : 14, background: "#121722", borderRadius: 8 }}>
                  <div
                    style={{
                      width: `${Math.max(bar.width, 8)}%`,
                      background: bar.tone === "win" ? "#3dff9a" : bar.tone === "lose" ? "#ff8a9a" : "#d5dce8",
                      borderRadius: 8,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div style={{ fontFamily: "Geist Mono", fontSize: 22, color: "#a8b4c6" }}>iswhatis.org</div>
    </div>
  );
}

export async function renderOgImage(input: {
  eyebrow: string;
  title: string;
  stat: string;
  label: string;
  width?: number;
  height?: number;
  bars?: {
    label: string;
    value: string;
    width: number;
    tone: "win" | "lose" | "mid";
    speedWidth?: number;
    speedValue?: string;
  }[];
  legend?: string;
}) {
  const width = input.width ?? OG_SIZE.width;
  const height = input.height ?? OG_SIZE.height;
  return new ImageResponse(
    <OgCard {...input} width={width} height={height} />,
    { width, height, fonts: await ogFonts() },
  );
}
