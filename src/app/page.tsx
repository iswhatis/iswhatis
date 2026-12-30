import { Suspense } from "react";
import Link from "next/link";
import { AboutNote } from "@/components/AboutNote";
import { Glossary } from "@/components/Glossary";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChartImage } from "@/components/ChartImage";
import { SitePhoto } from "@/components/SitePhoto";
import { SITE_PHOTOS } from "@/data/site-photos";
import { BenchmarkExplorer } from "@/components/BenchmarkExplorer";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { OwnerTestsFeature } from "@/components/OwnerTestsFeature";
import { SpeedLeaderboard } from "@/components/SpeedLeaderboard";
import { WhoBeatsWho } from "@/components/WhoBeatsWho";
import { getEntries, getMatchups, seedFallbackEntries, seedFallbackMatchups } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "IsWhatIs — Real local LLM speeds on real hardware",
  description: "A notebook of local LLM speeds on real hardware, including a 2018 Mac mini with no GPU.",
  openGraph: {
    title: "IsWhatIs — Real local LLM speeds on real hardware",
    description: "A notebook of local LLM speeds on real hardware, including a 2018 Mac mini with no GPU.",
    url: "https://iswhatis.org",
  },
  twitter: {
    card: "summary_large_image",
    title: "IsWhatIs — Real local LLM speeds on real hardware",
    description: "A notebook of local LLM speeds on real hardware, including a 2018 Mac mini with no GPU.",
  },
};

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
              <Link href="/andrews-tests/smart-enough-calculator">See my latest test</Link>
            </Button>
            <Button asChild variant="secondary">
              <a href="#matcher">Find a run for my device</a>
            </Button>
          </div>
          <p className="mt-3 font-mono text-sm tabular text-muted">
            {fallbackEntries.length} verified runs
          </p>
        </div>
        <div className="hero-photo">
          <SitePhoto
            photo={SITE_PHOTOS.macMini}
            preload
            quality={60}
            sizes="(max-width: 899px) calc(100vw - 32px), 560px"
            className="hero-photo-img"
          />
          <Card className="hero-photo-card gap-1 py-4">
            <p className="px-5 text-base text-text-secondary">2018 Mac mini, no GPU</p>
            <p className="px-5 font-mono text-base tabular text-accent sm:text-lg">
              qwen3.5:4b · 4.75/5 · 7.96 tok/s
            </p>
          </Card>
        </div>
      </section>

      <section className="space-y-3">
        <p className="kicker">The short version</p>
        <ChartImage slug="mac-mini" fetchPriority="low" />
      </section>

      <OwnerTestsFeature />
      <AboutNote />
      <Glossary />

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
