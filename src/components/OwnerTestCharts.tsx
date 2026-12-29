import { MiniBar } from "@/components/MiniBar";
import { WinnerBadge } from "@/components/WinnerBadge";
import { Card } from "@/components/ui/card";
import { formatNum } from "@/lib/format";

export function OwnerTestBars({
  title,
  unit,
  rows,
  lowerIsBetter = false,
}: {
  title: string;
  unit: string;
  rows: Array<{ label: string; value: number }>;
  lowerIsBetter?: boolean;
}) {
  const ranked = [...rows].sort((a, b) => (lowerIsBetter ? a.value - b.value : b.value - a.value));
  const scale = Math.max(...rows.map((row) => Math.abs(row.value)), 0.0001);
  const winner = ranked[0]?.label;
  return (
    <Card className="gap-3 py-4">
      <div className="px-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        <p className="font-mono text-xs uppercase tracking-wider text-muted">
          {lowerIsBetter ? "Lower is better" : "Higher is better"}
        </p>
      </div>
      <div className="mt-4 space-y-3">
        {ranked.map((row) => (
          <div key={row.label}>
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="text-sm">
                {row.label}
                {row.label === winner ? <span className="ml-2 inline-flex"><WinnerBadge /></span> : null}
              </span>
              <span className="font-mono text-sm tabular text-accent">
                {formatNum(row.value)}
                {unit}
              </span>
            </div>
            <MiniBar value={row.value} max={scale} tone={row.label === winner ? "win" : "runner"} />
          </div>
        ))}
      </div>
      </div>
    </Card>
  );
}
