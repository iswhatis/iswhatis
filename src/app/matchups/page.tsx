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
    <main id="main" className="wrap flex flex-1 flex-col gap-6 py-8">
      <section>
        <p className="kicker">Who Beats Who</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Verified head-to-heads. Exact numbers, clickable sources.
        </h1>
        <p className="lede mt-3">
          I keep these head-to-heads so I can see who actually wins: stock vs Heretic vs
          Obliteratus, published evals, and same-hardware speed. Eval-only records stay
          on this page and never enter the hardware speed table.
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
