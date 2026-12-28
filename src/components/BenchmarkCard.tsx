import { CopyButton } from "@/components/CopyButton";
import type { Entry } from "@/lib/types";
import { variantLabel } from "@/lib/variants";

function formatNum(value: number, digits = 1): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(digits).replace(/0+$/, "").replace(/\.$/, "");
}

export function BenchmarkCard({ entry }: { entry: Entry }) {
  return (
    <article className="border border-line bg-paper-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold leading-tight tracking-tight">{entry.model_name}</h2>
            <span className="border border-line px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted">
              {variantLabel(entry.variant_type)}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">{entry.device_name}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono text-3xl font-semibold leading-none tabular text-accent">
            {formatNum(entry.tokens_per_sec, 2)}
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">tok/s</div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="border border-line px-2 py-0.5 font-mono text-[11px] tabular">
          {formatNum(entry.params_b, 2)}B
        </span>
        <span className="border border-ink bg-ink px-2 py-0.5 font-mono text-[11px] text-paper-2">
          {entry.quantization}
        </span>
        <span className="border border-line px-2 py-0.5 font-mono text-[11px] tabular">
          {formatNum(entry.ram_gb, 0)} GB RAM
        </span>
        <span className="border border-line px-2 py-0.5 font-mono text-[11px]">{entry.runtime}</span>
        <span className="border border-line px-2 py-0.5 text-[11px]">{entry.use_case}</span>
      </div>

      {entry.peak_ram_gb != null ? (
        <p className="mt-3 font-mono text-xs tabular text-muted">
          Peak RAM {formatNum(entry.peak_ram_gb, 2)} GB
        </p>
      ) : null}
      {entry.heat_notes ? (
        <p className="mt-2 text-sm text-muted">{entry.heat_notes}</p>
      ) : null}
      {entry.notes ? <p className="mt-2 text-sm leading-6 text-ink/80">{entry.notes}</p> : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CopyButton value={entry.setup_command} />
        <a
          href={entry.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm underline underline-offset-4"
        >
          {entry.source_label}
        </a>
      </div>
    </article>
  );
}
