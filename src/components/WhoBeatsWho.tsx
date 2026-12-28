import Link from "next/link";
import { ComparisonChart } from "@/components/ComparisonChart";
import { chartsForMatchup } from "@/lib/matchup-charts";
import type { Entry, MatchupRecord } from "@/lib/types";

export function WhoBeatsWho({
  matchups,
  entries,
}: {
  matchups: MatchupRecord[];
  entries: Entry[];
}) {
  const featured =
    matchups.find((row) => row.id === "gemma-4-e4b-heretic-vs-obliteratus-vs-stock") ?? matchups[0];
  const featuredCharts = featured ? chartsForMatchup(featured).slice(0, 1) : [];
  const laptop = entries
    .filter((entry) => entry.device_name === "MacBook Air M1 (8GB, 2020)")
    .sort((a, b) => b.tokens_per_sec - a.tokens_per_sec);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#242C3B] bg-[#0B0E14] text-[#F4F6FB]">
      <div className="flex flex-wrap items-end justify-between gap-3 px-4 py-5 sm:px-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5B942]">Who Beats Who</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Verified head-to-heads</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#C5CBD8]">
            Surgical abliteration versus brute force, published evals, and same-hardware tok/s.
            Every number is sourced.
          </p>
        </div>
        <Link
          href="/matchups"
          className="border border-[#34D399] px-3 py-1.5 text-sm font-medium text-[#34D399]"
        >
          Open all matchups
        </Link>
      </div>
      <div className="grid gap-3 px-4 pb-5 sm:px-5">
        {featured && featuredCharts[0] ? (
          <div>
            <p className="mb-2 text-sm text-[#C5CBD8]">{featured.title}</p>
            <ComparisonChart chart={featuredCharts[0]} />
            {featured.source_url ? (
              <a
                href={featured.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-[#34D399] underline-offset-4 hover:underline"
              >
                {String(featured.metrics.source_label ?? "Source")}
              </a>
            ) : null}
          </div>
        ) : null}
        {laptop.length > 0 ? (
          <div className="rounded-xl border border-[#242C3B] bg-[#11161F] p-4">
            <h3 className="text-sm font-semibold">MacBook Air M1 8GB decode speed</h3>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#8E97A8]">
              Same device, Ollama, verified seed runs
            </p>
            <div className="mt-4 space-y-3">
              {laptop.map((entry, index) => {
                const max = laptop[0]?.tokens_per_sec ?? 1;
                return (
                  <div key={entry.id}>
                    <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                      <span>{entry.model_name}</span>
                      <span className="font-mono tabular text-[#34D399]">
                        {entry.tokens_per_sec} tok/s
                        {entry.peak_ram_gb != null ? ` · ${entry.peak_ram_gb} GB peak` : ""}
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-[#161C27]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, (entry.tokens_per_sec / max) * 100)}%`,
                          background: index === 0 ? "#34D399" : "#64748B",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <a
              href="https://github.com/mehmettdmr01/local-llm-8gb-m1"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm text-[#34D399] underline-offset-4 hover:underline"
            >
              Source: mehmettdmr01/local-llm-8gb-m1
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
