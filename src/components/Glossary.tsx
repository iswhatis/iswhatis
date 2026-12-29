const TERMS = [
  ["tok/s", "tokens per second, how fast the model writes"],
  ["Q4_K_M", "a compact 4-bit model file"],
  ["GSM8K", "a math word-problem quiz"],
  ["KL divergence", "how far the edit drifted from the original model"],
  ["HarmBench ASR", "share of restricted prompts answered"],
] as const;

export function Glossary() {
  return (
    <aside className="rounded-2xl border border-line bg-bg-card p-4 text-base leading-7 text-text-secondary">
      <p className="font-semibold text-text">Plain-English notes</p>
      <dl className="mt-2 grid gap-2 sm:grid-cols-2">
        {TERMS.map(([term, meaning]) => (
          <div key={term}>
            <dt className="font-mono text-sm text-accent">{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
