import { renderOgImage } from "@/lib/og-card";

export const alt = "Heretic Qwen3 4B Instruct refused 5 of 100 prompts. Stock refused 100 of 100.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function MatchupsOpenGraphImage() {
  return renderOgImage({
    eyebrow: "Who beats who",
    title: "Heretic vs stock Qwen3 4B Instruct",
    stat: "5 of 100",
    label: "Heretic refusals",
    bars: [
      { label: "Heretic", value: "5 of 100", width: 5, tone: "win" },
      { label: "Stock", value: "100 of 100", width: 100, tone: "lose" },
    ],
    legend: "Refusals out of 100",
  });
}
