export function MiniBar({
  value,
  max,
  tone = "win",
}: {
  value: number;
  max: number;
  tone?: "win" | "runner" | "lose";
}) {
  const width = max <= 0 || value === 0 ? 0 : Math.max(4, (Math.abs(value) / max) * 100);
  const toneClass = tone === "lose" ? "is-lose" : tone === "runner" ? "is-runner" : "";
  return (
    <div className="bar-track" aria-hidden="true">
      <div className={`bar-fill ${toneClass}`} style={{ width: `${width}%` }} />
    </div>
  );
}
