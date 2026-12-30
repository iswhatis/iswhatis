import { renderOgImage } from "@/lib/og-card";
import { loadOwnerTest } from "@/lib/owner-tests";
import { formatNum } from "@/lib/format";

export const alt = "qwen3.5:4b scored 4.75/5 at 7.96 tok/s on a 2018 Mac mini with no GPU";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OwnerTestOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const test = loadOwnerTest(slug);
  const nine = test?.runs.filter((run) => run.comparison_group === "original-nine") ?? [];
  const top = [...nine]
    .sort((a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec)
    .slice(0, 5);
  const winner = top[0];
  const maxTok = Math.max(...nine.map((run) => run.tokens_per_sec), 1);
  return renderOgImage({
    eyebrow: "Andrew's own tests",
    title: "9 small AI models on a 2018 Mac mini with no GPU",
    stat: winner ? `${formatNum(winner.practical_score)}/5` : "",
    label: winner ? `${winner.model_name} · ${formatNum(winner.tokens_per_sec)} tok/s` : "",
    bars: top.map((run) => ({
      label: run.model_name,
      value: `${formatNum(run.practical_score)}/5`,
      width: (run.practical_score / 5) * 100,
      tone: run.model_name === winner?.model_name ? "win" : "mid",
      speedWidth: (run.tokens_per_sec / maxTok) * 100,
      speedValue: `${formatNum(run.tokens_per_sec)} tok/s`,
    })),
    legend: "Speed tok/s, then practical /5",
  });
}
