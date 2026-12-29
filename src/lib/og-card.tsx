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
}: {
  eyebrow: string;
  title: string;
  stat: string;
  label: string;
  width: number;
  height: number;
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
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05, maxWidth: 980 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <div style={{ fontSize: 56, fontWeight: 700, color: "#3dff9a" }}>{stat}</div>
          <div style={{ fontSize: 28, color: "#d5dce8" }}>{label}</div>
        </div>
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
}) {
  const width = input.width ?? OG_SIZE.width;
  const height = input.height ?? OG_SIZE.height;
  return new ImageResponse(
    <OgCard {...input} width={width} height={height} />,
    { width, height, fonts: await ogFonts() },
  );
}
