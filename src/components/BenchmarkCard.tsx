import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { MiniBar } from "@/components/MiniBar";
import { VariantBadge } from "@/components/VariantBadge";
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
    <article className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm text-muted">{rank}</span>
            <h2 className="text-lg font-semibold leading-tight tracking-tight">{entry.model_name}</h2>
            <VariantBadge variant={entry.variant_type} />
            {ownerVerified ? <span className="badge badge-owner">{OWNER_TEST_SOURCE_LABEL}</span> : null}
          </div>
          <p className="mt-1 text-sm text-muted">{entry.device_name}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono text-3xl font-semibold leading-none tabular text-accent">
            {formatNum(entry.tokens_per_sec)}
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">tok/s</div>
        </div>
      </div>

      <div className="mt-3">
        <MiniBar value={entry.tokens_per_sec} max={maxSpeed} tone={rank === 1 ? "win" : "runner"} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="badge badge-stock">{formatNum(entry.params_b)}B</span>
        <span className="badge badge-owner">{entry.quantization}</span>
        <span className="badge badge-stock">{formatNum(entry.ram_gb, 0)} GB RAM</span>
        <span className="badge badge-stock">{entry.runtime}</span>
        <span className="badge badge-stock">{entry.use_case}</span>
      </div>

      {entry.peak_ram_gb != null ? (
        <p className="mt-3 font-mono text-sm tabular text-muted">
          Peak RAM {formatNum(entry.peak_ram_gb)} GB
        </p>
      ) : null}
      {entry.heat_notes ? <p className="mt-2 text-sm text-text-secondary">{entry.heat_notes}</p> : null}
      {entry.notes ? <p className="mt-2 text-sm leading-6 text-text-secondary">{entry.notes}</p> : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CopyButton value={entry.setup_command} />
        {sourceHref ? (
          sourceHref.startsWith("/") ? (
            <Link href={sourceHref} className="inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline">
              {entry.source_label}
            </Link>
          ) : (
            <a
              href={sourceHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline"
            >
              {entry.source_label}
            </a>
          )
        ) : (
          <span className="text-sm text-text-secondary">{entry.source_label}</span>
        )}
      </div>
    </article>
  );
}
