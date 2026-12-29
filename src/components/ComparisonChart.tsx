"use client";

import { useMemo, useState } from "react";
import { MiniBar } from "@/components/MiniBar";
import { WinnerBadge } from "@/components/WinnerBadge";
import type { MatchupChart } from "@/lib/matchup-charts";

function displayLabel(label: string): string {
  const parts = label.split("/");
  return parts[parts.length - 1] ?? label;
}

function formatValue(value: number, unit: string): string {
  const text = Number.isInteger(value)
    ? String(value)
    : value.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  return `${text}${unit}`;
}

export function ComparisonChart({ chart }: { chart: MatchupChart }) {
  const [metric, setMetric] = useState(chart.groups[0]?.label ?? "");
  const [activeSeries, setActiveSeries] = useState<string | null>(null);
  const group = chart.groups.find((item) => item.label === metric) ?? chart.groups[0];
  const scale = useMemo(() => {
    if (!group) return 1;
    const values = Object.values(group.values).map((value) => Math.abs(value));
    return Math.max(...values, 0.0001);
  }, [group]);

  const ranked = useMemo(() => {
    if (!group) return [];
    return chart.series
      .filter((series) => group.values[series.key] != null)
      .map((series) => ({ series, value: group.values[series.key] }))
      .sort((a, b) =>
        group.lowerIsBetter ? a.value - b.value : b.value - a.value,
      );
  }, [chart.series, group]);

  if (!group) return null;

  const baselineZero =
    group.lowerIsBetter && ranked.some((row) => row.value === 0) && /kl divergence vs original/i.test(chart.title);
  const winnerKey = baselineZero ? undefined : ranked[0]?.series.key;

  return (
    <div className="rounded-2xl border border-line bg-bg-elevated p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-text">{chart.title}</h3>
        {chart.groups.length > 1 ? (
          <div className="flex flex-wrap gap-1.5">
            {chart.groups.map((item) => {
              const active = item.label === group.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setMetric(item.label)}
                  className={`chip ${active ? "is-active" : ""}`}
                  aria-pressed={active}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
      <p className="mt-2 font-mono text-xs uppercase tracking-wider text-muted">
        {group.lowerIsBetter ? "Lower is better" : "Higher is better"}
      </p>
      <div className="mt-4 space-y-3">
        {ranked.map(({ series, value }) => {
          const dimmed = activeSeries != null && activeSeries !== series.key;
          const winner = series.key === winnerKey;
          return (
            <button
              key={series.key}
              type="button"
              onMouseEnter={() => setActiveSeries(series.key)}
              onMouseLeave={() => setActiveSeries(null)}
              onFocus={() => setActiveSeries(series.key)}
              onBlur={() => setActiveSeries(null)}
              className="block min-h-11 w-full text-left"
            >
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className={`text-sm ${dimmed ? "text-muted" : "text-text"}`}>
                  {displayLabel(series.label)}
                  {winner ? <span className="ml-2 inline-flex"><WinnerBadge /></span> : null}
                </span>
                <span className={`font-mono text-sm tabular ${value < 0 ? "text-lose" : "text-accent"}`}>
                  {formatValue(value, group.unit)}
                </span>
              </div>
              <div className={dimmed ? "opacity-40" : undefined}>
                <MiniBar
                  value={value}
                  max={scale}
                  tone={value < 0 ? "lose" : winner ? "win" : "runner"}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
