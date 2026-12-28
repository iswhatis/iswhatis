import { seedFallbackEntries } from "@/lib/data";

export function SiteFooter() {
  const count = seedFallbackEntries().length;
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Real local LLM speeds on real hardware. No hype—just what actually runs.</p>
        <p className="font-mono text-xs tabular">{count} verified runs · under 10B</p>
      </div>
    </footer>
  );
}
