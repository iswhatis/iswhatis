import type { Metadata } from "next";
import { Suspense } from "react";
import { MatchupBoard } from "@/components/MatchupBoard";
import {
  getMatchups,
  seedFallbackEvalModels,
  seedFallbackMatchups,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Who Beats Who",
  description:
    "Verified head-to-head matchups for local LLMs under 10B: stock vs Heretic vs Obliteratus, published evals, and same-hardware tok/s.",
  alternates: { canonical: "https://iswhatis.org/matchups" },
};

export default function MatchupsPage() {
  const fallbackMatchups = seedFallbackMatchups();
  const evalModels = seedFallbackEvalModels();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-5">
      <section>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Who Beats Who</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          Verified head-to-heads. Exact numbers, clickable sources.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
          Stock vs Heretic vs Obliteratus, top-rated under-10B evals, and same-hardware
          speed comparisons. Eval-only records stay on this page and never enter the
          hardware speed table.
        </p>
      </section>
      <Suspense fallback={<MatchupBoard matchups={fallbackMatchups} evalModels={evalModels} />}>
        <LiveMatchups />
      </Suspense>
    </main>
  );
}

async function LiveMatchups() {
  const matchups = await getMatchups();
  return <MatchupBoard matchups={matchups} evalModels={seedFallbackEvalModels()} />;
}
