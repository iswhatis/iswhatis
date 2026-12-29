import { renderOgImage } from "@/lib/og-card";
import { seedFallbackMatchups } from "@/lib/data";
import { verdictForMatchup } from "@/lib/matchup-verdict";

export const alt = "Who Beats Who — verified local LLM matchups";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function MatchupsOpenGraphImage() {
  const matchups = seedFallbackMatchups();
  const first = matchups[0];
  const verdict = first ? verdictForMatchup(first) : null;
  return renderOgImage({
    eyebrow: "Who Beats Who",
    title: verdict?.headline ?? "Verified head-to-heads",
    stat: String(matchups.length),
    label: "sourced matchups",
  });
}
