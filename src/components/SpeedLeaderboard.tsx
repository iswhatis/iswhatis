import Link from "next/link";
import { MiniBar } from "@/components/MiniBar";
import { VariantBadge } from "@/components/VariantBadge";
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
  const maxQuality = 5;

  return (
    <section className="grid min-w-0 gap-4 lg:grid-cols-2">
      <div className="card min-w-0 p-4 sm:p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="kicker">Speed board</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Fastest sourced runs so far</h2>
          </div>
          <p className="font-mono text-xs tabular text-muted">tok/s</p>
        </div>
        <ol className="mt-5 space-y-4">
          {top.map((entry, index) => (
            <li key={entry.id}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    <span className="mr-2 font-mono text-sm text-muted">{index + 1}</span>
                    {entry.model_name}
                  </p>
                  <p className="truncate text-sm text-muted">{entry.device_name}</p>
                </div>
                <p className="shrink-0 font-mono text-lg font-semibold tabular text-accent">
                  {formatNum(entry.tokens_per_sec)}
                </p>
              </div>
              <MiniBar value={entry.tokens_per_sec} max={maxSpeed} tone={index === 0 ? "win" : "runner"} />
            </li>
          ))}
        </ol>
      </div>

      <div className="card min-w-0 p-4 sm:p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="kicker">Quality board</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Mac mini real-work scores</h2>
          </div>
          <Link href="/andrews-tests/mac-mini-2018" className="btn btn-ghost">
            Open tests
          </Link>
        </div>
        <p className="mt-2 text-sm text-text-secondary">
          Andrew&apos;s own tests. Practical /5 on a 2018 Intel Mac mini, CPU only.
        </p>
        <ol className="mt-5 space-y-4">
          {quality.map((run, index) => (
            <li key={run.id}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <span className="font-mono text-sm text-muted">{index + 1}</span>
                    {run.model_name}
                    {index === 0 ? <span className="badge badge-win">Winner</span> : null}
                    <VariantBadge variant={run.variant_type} />
                  </p>
                  <p className="text-sm text-muted">
                    {formatNum(run.tokens_per_sec)} tok/s · quiz {formatNum(run.quality_score, 2)}/5
                  </p>
                </div>
                <p className="shrink-0 font-mono text-lg font-semibold tabular text-accent">
                  {formatNum(run.practical_score, 2)}/5
                </p>
              </div>
              <MiniBar value={run.practical_score} max={maxQuality} tone={index === 0 ? "win" : "runner"} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
