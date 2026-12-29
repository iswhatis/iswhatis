import { Suspense } from "react";
import Link from "next/link";
import { AboutNote } from "@/components/AboutNote";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BenchmarkExplorer } from "@/components/BenchmarkExplorer";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { OwnerTestsFeature } from "@/components/OwnerTestsFeature";
import { SpeedLeaderboard } from "@/components/SpeedLeaderboard";
import { WhoBeatsWho } from "@/components/WhoBeatsWho";
import { getEntries, getMatchups, seedFallbackEntries, seedFallbackMatchups } from "@/lib/data";

export default function HomePage() {
  const fallbackEntries = seedFallbackEntries();
  const fallbackMatchups = seedFallbackMatchups();
  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-12 py-12">
      <section className="hero-grid">
        <div>
          <p className="kicker">A local LLM notebook</p>
          <h1 className="mt-3 max-w-3xl display">
            I test small local models on the hardware I actually own and share what works.
          </h1>
          <p className="lede mt-4">
            Real tok/s, real devices, sourced numbers. If you like poking at models under 10B
            on phones, laptops, mini PCs, and a Raspberry Pi, this is the notebook I keep.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/andrews-tests/mac-mini-2018">See my Mac mini tests</Link>
            </Button>
            <Button asChild variant="secondary">
              <a href="#matcher">Find a run for my device</a>
            </Button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Card className="stat-tile gap-1 py-4">
            <p className="px-5 font-mono text-3xl font-semibold tabular text-accent">
              {fallbackEntries.length}
            </p>
            <p className="px-5 text-base text-muted">Verified runs on the board</p>
          </Card>
          <Card className="stat-tile gap-1 py-4">
            <p className="px-5 font-mono text-3xl font-semibold tabular">Under 10B</p>
            <p className="px-5 text-base text-muted">The models I actually care about</p>
          </Card>
          <Card className="stat-tile gap-1 py-4">
            <p className="px-5 font-mono text-3xl font-semibold tabular">Sourced</p>
            <p className="px-5 text-base text-muted">Every number has a trail</p>
          </Card>
        </div>
      </section>

      <OwnerTestsFeature />
      <AboutNote />

      <Suspense
        fallback={
          <>
            <SpeedLeaderboard entries={fallbackEntries} />
            <WhoBeatsWho matchups={fallbackMatchups} entries={fallbackEntries} />
            <BenchmarkExplorer entries={fallbackEntries} />
          </>
        }
      >
        <LiveHome />
      </Suspense>
      <NewsletterSignup />
    </main>
  );
}

async function LiveHome() {
  const [entries, matchups] = await Promise.all([getEntries(), getMatchups()]);
  return (
    <>
      <SpeedLeaderboard entries={entries} />
      <WhoBeatsWho matchups={matchups} entries={entries} />
      <BenchmarkExplorer entries={entries} />
    </>
  );
}
