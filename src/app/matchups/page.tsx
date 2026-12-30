import type { Metadata } from "next";
import { Suspense } from "react";
import { MatchupBoard } from "@/components/MatchupBoard";
import { ChartImage } from "@/components/ChartImage";
import { FurtherReading } from "@/components/FurtherReading";
import { Glossary } from "@/components/Glossary";
import { SourceLink } from "@/components/SourceLink";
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
  openGraph: {
    title: "Who beats who",
    description: "Heretic Qwen3 4B Instruct refused 5 of 100 restricted prompts. Stock refused 100 of 100.",
    url: "https://iswhatis.org/matchups",
  },
  twitter: {
    card: "summary_large_image",
    title: "Who beats who",
    description: "Heretic Qwen3 4B Instruct refused 5 of 100 restricted prompts. Stock refused 100 of 100.",
  },
};

export default function MatchupsPage() {
  const fallbackMatchups = seedFallbackMatchups();
  const evalModels = seedFallbackEvalModels();
  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-12 py-12">
      <section>
        <p className="kicker">Who Beats Who</p>
        <h1 className="mt-3 max-w-3xl display">
          Who beats who
        </h1>
        <p className="lede mt-3">
          I keep these head-to-heads so I can see who actually wins: stock vs Heretic vs
          Obliteratus, published evals, and same-hardware speed. Eval-only records stay
          on this page and never enter the hardware speed table.
        </p>
        <div className="mt-6 grid gap-4">
          <ChartImage slug="heretic-refusals" fetchPriority="high" />
          <p className="text-sm leading-6 text-muted">
            Source:{" "}
            <SourceLink href="https://huggingface.co/heretic-org/Qwen3-4B-Instruct-2507-heretic">
              heretic-org model card, Heretic v1.2.0
            </SourceLink>
          </p>
          <ChartImage slug="gemma-4-e4b" />
          <p className="text-sm leading-6 text-muted">
            Source:{" "}
            <SourceLink href="https://huggingface.co/DreamFast/Gemma4-e4b-abliterlitics">
              DreamFast Abliterlitics, Gemma 4 E4B 23-variant comparison
            </SourceLink>
            . These are published third-party results.
          </p>
        </div>
        <div className="mt-4">
          <Glossary />
        </div>
      </section>
      <Suspense fallback={<MatchupBoard matchups={fallbackMatchups} evalModels={evalModels} />}>
        <LiveMatchups />
      </Suspense>
      <FurtherReading page="matchups" />
    </main>
  );
}

async function LiveMatchups() {
  const matchups = await getMatchups();
  return <MatchupBoard matchups={matchups} evalModels={seedFallbackEvalModels()} />;
}
