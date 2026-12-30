import Link from "next/link";
import { ChartImage } from "@/components/ChartImage";
import { MiniBar } from "@/components/MiniBar";
import { SitePhoto } from "@/components/SitePhoto";
import { VariantBadge } from "@/components/VariantBadge";
import { WinnerBadge } from "@/components/WinnerBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SITE_PHOTOS } from "@/data/site-photos";
import { formatNum } from "@/lib/format";
import { loadOwnerTests } from "@/lib/owner-tests";

export function OwnerTestsFeature() {
  const test = loadOwnerTests()[0];
  if (!test) return null;
  const nine = test.runs.filter((run) => run.comparison_group === "original-nine");
  const ranked = [...nine].sort(
    (a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec,
  );
  const winner = ranked[0];
  const maxQuality = 5;

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="border-b border-line px-4 py-5 sm:px-6">
        <p className="kicker">Andrew&apos;s own tests</p>
        <h2 className="mt-2 max-w-3xl section-title">
          My latest test: a 2018 Mac mini with no GPU
        </h2>
        <p className="lede mt-3">
          Most of this site collects sourced numbers from other people. This part is my lab
          notebook: I sat down with a 2018 Intel Mac mini, ran the models, and wrote down what
          happened.
        </p>
      </div>
      <div className="px-4 pt-4 sm:px-6">
        <figure className="overflow-hidden rounded-2xl border border-line">
          <SitePhoto
            photo={SITE_PHOTOS.macMini}
            sizes="(max-width: 767px) 100vw, 1080px"
            fetchPriority="low"
            className="feature-photo"
          />
        </figure>
      </div>
      <div className="chart-bleed px-4 pt-4 sm:px-6">
        <ChartImage slug="mac-mini" fetchPriority="low" />
      </div>
      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            {test.tested_on} · {test.hardware.device} · {test.runs.length} runs
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight">{test.title}</h3>
          <p className="mt-3 text-base leading-7 text-text-secondary">{test.summary}</p>
          {winner ? (
            <div className="mt-4 rounded-2xl border border-accent bg-accent-dim p-4">
              <p className="text-sm text-accent">Highest practical score in the original nine</p>
              <p className="mt-1 text-lg font-semibold">{winner.model_name}</p>
              <p className="mt-1 font-mono text-sm tabular text-text-secondary">
                {formatNum(winner.practical_score)}/5 practical · {formatNum(winner.tokens_per_sec)} tok/s · quiz{" "}
                {formatNum(winner.quality_score)}/5
              </p>
            </div>
          ) : null}
          <p className="mt-5">
            <Button asChild>
              <Link href={`/andrews-tests/${test.slug}`}>Read the Mac mini write-up</Link>
            </Button>
          </p>
        </div>
        <ol className="space-y-3">
          {ranked.slice(0, 5).map((run, index) => (
            <li key={run.id}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <p className="flex min-w-0 flex-wrap items-center gap-2 font-semibold">
                  <span className="font-mono text-sm text-muted">{index + 1}</span>
                  <span className="truncate">{run.model_name}</span>
                  {index === 0 ? <WinnerBadge /> : null}
                  <VariantBadge variant={run.variant_type} />
                </p>
                <span className="font-mono text-sm tabular text-accent">
                  {formatNum(run.practical_score)}/5
                </span>
              </div>
              <MiniBar value={run.practical_score} max={maxQuality} tone={index === 0 ? "win" : "runner"} />
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
