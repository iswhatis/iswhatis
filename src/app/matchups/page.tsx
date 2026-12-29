import type { Metadata } from "next";
import { Suspense } from "react";
import { MatchupBoard } from "@/components/MatchupBoard";
import { Card } from "@/components/ui/card";
import { WinnerBadge } from "@/components/WinnerBadge";
import { verdictForMatchup } from "@/lib/matchup-verdict";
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
    <main id="main" className="wrap flex flex-1 flex-col gap-12 py-12">
      <section>
        <p className="kicker">Who Beats Who</p>
        <h1 className="mt-3 max-w-3xl display">
          Verified head-to-heads. Exact numbers, clickable sources.
        </h1>
        <p className="lede mt-3">
          I keep these head-to-heads so I can see who actually wins: stock vs Heretic vs
          Obliteratus, published evals, and same-hardware speed. Eval-only records stay
          on this page and never enter the hardware speed table.
        </p>
        {fallbackMatchups[0] ? (
          <Card className="mt-6 gap-2 py-5">
            <div className="flex flex-wrap items-center gap-2 px-5">
              <WinnerBadge />
              <p className="text-base text-text-secondary">First verified matchup on this page</p>
            </div>
            <p className="px-5 text-xl font-semibold tracking-tight">
              {verdictForMatchup(fallbackMatchups[0]).headline}
            </p>
            {fallbackMatchups[0].winner_summary ? (
              <p className="px-5 text-base leading-7 text-text-secondary">
                {fallbackMatchups[0].winner_summary}
              </p>
            ) : null}
          </Card>
        ) : null}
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
