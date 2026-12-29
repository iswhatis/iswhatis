import { renderOgImage, OG_SIZE, X_SIZE } from "@/lib/og-card";

function clip(value: string | null, fallback: string, max: number) {
  const text = (value ?? fallback).trim() || fallback;
  return text.slice(0, max);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const size = url.searchParams.get("size") === "og" ? OG_SIZE : X_SIZE;
  return renderOgImage({
    eyebrow: clip(url.searchParams.get("eyebrow"), "A local LLM notebook", 48),
    title: clip(url.searchParams.get("title"), "Real local LLM speeds on real hardware", 90),
    stat: clip(url.searchParams.get("stat"), "87", 24),
    label: clip(url.searchParams.get("label"), "verified runs", 48),
    width: size.width,
    height: size.height,
  });
}
