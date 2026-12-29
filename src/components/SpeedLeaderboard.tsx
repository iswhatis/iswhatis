import Link from "next/link";
import { MiniBar } from "@/components/MiniBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatNum } from "@/lib/format";
import { loadOwnerTests } from "@/lib/owner-tests";
import type { Entry } from "@/lib/types";

export function SpeedLeaderboard({ entries }: { entries: Entry[] }) {
  const top = [...entries].sort((a, b) => b.tokens_per_sec - a.tokens_per_sec).slice(0, 8);
  const maxSpeed = top[0]?.tokens_per_sec ?? 1;
  const owner = loadOwnerTests()[0];
  const quality = owner
    ? [...owner.runs]
        .filter((run) => run.comparison_group === "original-nine")
        .sort((a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec)
        .slice(0, 6)
    : [];

  return (
    <section className="grid min-w-0 gap-6 lg:grid-cols-2">
      <Card className="min-w-0 gap-4 py-5">
        <div className="px-5">
          <p className="kicker">Speed board</p>
          <h2 className="mt-2 section-title">Fastest sourced runs across different devices</h2>
          <p className="mt-2 text-base text-text-secondary">tok/s means tokens per second.</p>
        </div>
        <ol className="space-y-4 px-5">
          {top.map((entry, index) => (
            <li key={entry.id} className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 font-semibold">
                  <span className="mr-2 font-mono text-sm text-muted">{index + 1}</span>
                  {entry.model_name}
                </p>
                <p className="flex shrink-0 items-center gap-2 font-mono text-base tabular text-accent">
                  {index === 0 ? (
                    <Badge className="border-accent bg-accent text-accent-ink">Fastest</Badge>
                  ) : null}
                  {formatNum(entry.tokens_per_sec)} tok/s
                </p>
              </div>
              <p className="mt-1 text-base text-text-secondary">{entry.device_name}</p>
              <div className="mt-2">
                <MiniBar value={entry.tokens_per_sec} max={maxSpeed} tone={index === 0 ? "win" : "runner"} />
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="min-w-0 gap-4 py-5">
        <div className="flex flex-wrap items-end justify-between gap-3 px-5">
          <div>
            <p className="kicker">Quality board</p>
            <h2 className="mt-2 section-title">Mac mini real-work scores</h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/andrews-tests/mac-mini-2018">Open tests</Link>
          </Button>
        </div>
        <p className="px-5 text-base text-text-secondary">
          Practical score out of 5 on a 2018 Intel Mac mini, CPU only.
        </p>
        <ol className="space-y-4 px-5">
          {quality.map((run, index) => (
            <li key={run.id} className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 font-semibold">
                  <span className="mr-2 font-mono text-sm text-muted">{index + 1}</span>
                  {run.model_name}
                </p>
                <p className="shrink-0 font-mono text-base tabular text-accent">
                  {formatNum(run.practical_score)}/5
                </p>
              </div>
              <p className="mt-1 text-base text-muted">
                {formatNum(run.tokens_per_sec)} tok/s · quiz {formatNum(run.quality_score)}/5
              </p>
              <div className="mt-2">
                <MiniBar value={run.practical_score} max={5} tone={index === 0 ? "win" : "runner"} />
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
}
