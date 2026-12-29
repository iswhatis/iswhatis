import { Cpu } from "lucide-react";
import Link from "next/link";
import { MiniBar } from "@/components/MiniBar";
import { VariantBadge } from "@/components/VariantBadge";
import { WinnerBadge } from "@/components/WinnerBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
    <section className="grid min-w-0 gap-6 lg:grid-cols-2">
      <Card className="min-w-0 gap-4 py-5">
        <div className="flex items-end justify-between gap-3 px-5">
          <div>
            <p className="kicker">Speed board</p>
            <h2 className="mt-2 section-title">Fastest sourced runs so far</h2>
          </div>
          <p className="font-mono text-xs tabular text-muted">tok/s</p>
        </div>
        <div className="table-wrap mx-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>tok/s</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {top.map((entry, index) => (
                <TableRow key={entry.id} className={index === 0 ? "is-winner" : undefined}>
                  <TableCell className="num">{index + 1}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{entry.model_name}</span>
                      {index === 0 ? <WinnerBadge /> : null}
                    </div>
                    <div className="mt-2 min-w-28">
                      <MiniBar value={entry.tokens_per_sec} max={maxSpeed} tone={index === 0 ? "win" : "runner"} />
                    </div>
                  </TableCell>
                  <TableCell className="text-base text-text-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <Cpu className="size-4 shrink-0" aria-hidden="true" />
                      {entry.device_name}
                    </span>
                  </TableCell>
                  <TableCell className="num text-accent">{formatNum(entry.tokens_per_sec)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card className="min-w-0 gap-4 py-5">
        <div className="flex items-end justify-between gap-3 px-5">
          <div>
            <p className="kicker">Quality board</p>
            <h2 className="mt-2 section-title">Mac mini real-work scores</h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/andrews-tests/mac-mini-2018">Open tests</Link>
          </Button>
        </div>
        <p className="px-5 text-base text-text-secondary">
          Andrew&apos;s own tests. Practical /5 on a 2018 Intel Mac mini, CPU only.
        </p>
        <div className="table-wrap mx-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Practical /5</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quality.map((run, index) => (
                <TableRow key={run.id} className={index === 0 ? "is-winner" : undefined}>
                  <TableCell className="num">{index + 1}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{run.model_name}</span>
                      {index === 0 ? <WinnerBadge /> : null}
                      <VariantBadge variant={run.variant_type} />
                    </div>
                    <p className="mt-1 text-base text-muted">
                      {formatNum(run.tokens_per_sec)} tok/s · quiz {formatNum(run.quality_score, 2)}/5
                    </p>
                    <div className="mt-2">
                      <MiniBar value={run.practical_score} max={maxQuality} tone={index === 0 ? "win" : "runner"} />
                    </div>
                  </TableCell>
                  <TableCell className="num text-accent">{formatNum(run.practical_score, 2)}/5</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </section>
  );
}
