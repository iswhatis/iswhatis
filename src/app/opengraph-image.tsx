import { renderOgImage } from "@/lib/og-card";
import { loadOwnerTests } from "@/lib/owner-tests";
import { formatNum } from "@/lib/format";

export const alt = "Mac mini chart: qwen3.5:4b scored 4.75/5 at 7.96 tok/s";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const nine = loadOwnerTests()[0]?.runs.filter((run) => run.comparison_group === "original-nine") ?? [];
  const top = [...nine].sort((a, b) => b.practical_score - a.practical_score).slice(0, 4);
  const maxTok = Math.max(...nine.map((run) => run.tokens_per_sec), 1);
  return renderOgImage({
    eyebrow: "A local LLM notebook",
    title: "Real local LLM speeds on real hardware",
    stat: "4.75/5",
    label: "qwen3.5:4b on a Mac mini",
    bars: top.map((run) => ({
      label: run.model_name,
      value: `${formatNum(run.practical_score)}/5`,
      width: (run.practical_score / 5) * 100,
      tone: run.model_name === "qwen3.5:4b" ? "win" : "mid",
      speedWidth: (run.tokens_per_sec / maxTok) * 100,
      speedValue: `${formatNum(run.tokens_per_sec)} tok/s`,
    })),
    legend: "Speed tok/s, then practical /5",
  });
}
