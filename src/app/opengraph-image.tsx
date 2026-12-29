import { renderOgImage } from "@/lib/og-card";
import { seedFallbackEntries } from "@/lib/data";

export const alt = "IsWhatIs — Real local LLM speeds on real hardware";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const count = seedFallbackEntries().length;
  return renderOgImage({
    eyebrow: "A local LLM notebook",
    title: "Real local LLM speeds on real hardware",
    stat: String(count),
    label: "verified runs on the board",
  });
}
