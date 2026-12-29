import { renderOgImage } from "@/lib/og-card";
import { loadOwnerTest } from "@/lib/owner-tests";
import { formatNum } from "@/lib/format";

export const alt = "Andrew's own local LLM tests";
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
  const winner = [...nine].sort(
    (a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec,
  )[0];
  return renderOgImage({
    eyebrow: "Andrew's own tests",
    title: winner
      ? `${winner.model_name} won on a ${test?.hardware.device ?? "named device"}`
      : test?.title ?? "Andrew's own tests",
    stat: winner ? `${formatNum(winner.practical_score)}/5` : String(test?.runs.length ?? 0),
    label: winner
      ? `practical · ${formatNum(winner.tokens_per_sec)} tok/s · CPU only`
      : "owner-verified runs",
  });
}
