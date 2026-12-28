"use client";

import { useMemo, useState } from "react";
import type { MatchupChart } from "@/lib/matchup-charts";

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

  if (!group) return null;

  return (
    <div className="rounded-xl border border-[#242C3B] bg-[#11161F] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#F4F6FB]">{chart.title}</h3>
        {chart.groups.length > 1 ? (
          <div className="flex flex-wrap gap-1.5">
            {chart.groups.map((item) => {
              const active = item.label === group.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setMetric(item.label)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[11px] ${
                    active
                      ? "border-[#34D399] bg-[#34D399] text-[#06281C]"
                      : "border-[#242C3B] text-[#C5CBD8]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-[#8E97A8]">
        {group.lowerIsBetter ? "Lower is better" : "Higher is better"}
      </p>
      <div className="mt-4 space-y-3">
        {chart.series
          .filter((series) => group.values[series.key] != null)
          .map((series) => {
            const value = group.values[series.key];
            const width = value === 0 ? 0 : Math.max(4, (Math.abs(value) / scale) * 100);
            const dimmed = activeSeries != null && activeSeries !== series.key;
            return (
              <button
                key={series.key}
                type="button"
                onMouseEnter={() => setActiveSeries(series.key)}
                onMouseLeave={() => setActiveSeries(null)}
                onFocus={() => setActiveSeries(series.key)}
                onBlur={() => setActiveSeries(null)}
                className="block w-full text-left"
              >
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <span className={`text-sm ${dimmed ? "text-[#6C7588]" : "text-[#F4F6FB]"}`}>
                    {series.label}
                  </span>
                  <span
                    className={`font-mono text-sm tabular ${
                      value < 0 ? "text-[#FB7185]" : "text-[#34D399]"
                    }`}
                  >
                    {formatValue(value, group.unit)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[#161C27]">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${width}%`,
                      background: value < 0 ? "#FB7185" : series.color,
                      opacity: dimmed ? 0.35 : 1,
                    }}
                  />
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}
