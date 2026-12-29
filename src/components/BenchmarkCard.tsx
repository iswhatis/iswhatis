import { Cpu } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { MiniBar } from "@/components/MiniBar";
import { SourceLink } from "@/components/SourceLink";
import { VariantBadge } from "@/components/VariantBadge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatNum } from "@/lib/format";
import { ownerTestPathForEntry, OWNER_TEST_SOURCE_LABEL } from "@/lib/owner-tests";
import type { Entry } from "@/lib/types";
import { isHttpUrl } from "@/lib/validate";

export function BenchmarkCard({
  entry,
  maxSpeed,
  rank,
}: {
  entry: Entry;
  maxSpeed: number;
  rank: number;
}) {
  const ownerVerified = entry.source_label === OWNER_TEST_SOURCE_LABEL;
  const ownerPath = ownerVerified ? ownerTestPathForEntry(entry.id) : null;
  const sourceHref = isHttpUrl(entry.source_url) ? entry.source_url : ownerPath;
  return (
    <Card className="gap-3 py-4">
      <div className="flex items-start justify-between gap-3 px-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm text-muted">{rank}</span>
            <h2 className="text-lg font-semibold leading-tight tracking-tight">{entry.model_name}</h2>
            <VariantBadge variant={entry.variant_type} />
            {ownerVerified ? (
              <Badge className="border-accent bg-accent text-accent-ink">{OWNER_TEST_SOURCE_LABEL}</Badge>
            ) : null}
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 text-base text-muted">
            <Cpu className="size-4 shrink-0" aria-hidden="true" />
            {entry.device_name}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono text-3xl font-semibold leading-none tabular text-accent">
            {formatNum(entry.tokens_per_sec)}
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">tok/s</div>
        </div>
      </div>

      <div className="px-4">
        <MiniBar value={entry.tokens_per_sec} max={maxSpeed} tone={rank === 1 ? "win" : "runner"} />
      </div>

      <div className="flex flex-wrap gap-1.5 px-4">
        <Badge className="border-line bg-bg-hover text-text-secondary">{formatNum(entry.params_b)}B</Badge>
        <Badge className="border-accent bg-accent text-accent-ink">{entry.quantization}</Badge>
        <Badge className="border-line bg-bg-hover text-text-secondary">{formatNum(entry.ram_gb, 0)} GB RAM</Badge>
        <Badge className="border-line bg-bg-hover text-text-secondary">{entry.runtime}</Badge>
        <Badge className="border-line bg-bg-hover text-text-secondary">{entry.use_case}</Badge>
      </div>

      {entry.peak_ram_gb != null ? (
        <p className="px-4 font-mono text-base tabular text-muted">
          Peak RAM {formatNum(entry.peak_ram_gb)} GB
        </p>
      ) : null}
      {entry.heat_notes ? <p className="px-4 text-base text-text-secondary">{entry.heat_notes}</p> : null}
      {entry.notes ? <p className="px-4 text-base leading-7 text-text-secondary">{entry.notes}</p> : null}

      <div className="flex flex-wrap items-center gap-3 px-4">
        <CopyButton value={entry.setup_command} />
        {sourceHref ? (
          sourceHref.startsWith("/") ? (
            <Link href={sourceHref} className="inline-flex min-h-11 items-center text-base text-accent underline-offset-4 hover:underline">
              {entry.source_label}
            </Link>
          ) : (
            <SourceLink href={sourceHref}>{entry.source_label}</SourceLink>
          )
        ) : (
          <span className="text-base text-text-secondary">{entry.source_label}</span>
        )}
      </div>
    </Card>
  );
}
