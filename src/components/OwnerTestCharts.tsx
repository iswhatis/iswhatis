function formatNum(value: number, digits = 2): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(digits).replace(/0+$/, "").replace(/\.$/, "");
}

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
  const scale = Math.max(...rows.map((row) => Math.abs(row.value)), 0.0001);
  return (
    <div className="border border-line bg-paper-2 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {lowerIsBetter ? "Lower is better" : "Higher is better"}
        </p>
      </div>
      <div className="mt-4 space-y-3">
        {rows.map((row) => {
          const width = row.value === 0 ? 0 : Math.max(4, (Math.abs(row.value) / scale) * 100);
          return (
            <div key={row.label}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="text-sm">{row.label}</span>
                <span className="font-mono text-sm tabular text-accent">
                  {formatNum(row.value)}
                  {unit}
                </span>
              </div>
              <div className="h-2 overflow-hidden bg-line/60">
                <div className="h-full bg-accent" style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
