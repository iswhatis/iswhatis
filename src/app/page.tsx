import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { AboutNote } from "@/components/AboutNote";
import { Glossary } from "@/components/Glossary";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HERO_IMAGE } from "@/lib/hero";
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
              <Link href="/andrews-tests/mac-mini-2018">See my Mac mini tests</Link>
            </Button>
            <Button asChild variant="secondary">
              <a href="#matcher">Find a run for my device</a>
            </Button>
          </div>
          <p className="mt-3 font-mono text-sm tabular text-muted">
            {fallbackEntries.length} verified runs
          </p>
        </div>
        <div className="grid gap-3">
          <Image
            src={HERO_IMAGE.mobileSrc}
            width={HERO_IMAGE.mobileWidth}
            height={HERO_IMAGE.mobileHeight}
            alt={HERO_IMAGE.alt}
            className="h-auto w-full rounded-2xl border border-line md:hidden"
            priority
          />
          <Image
            src={HERO_IMAGE.src}
            width={HERO_IMAGE.width}
            height={HERO_IMAGE.height}
            alt={HERO_IMAGE.alt}
            className="hidden h-auto w-full rounded-2xl border border-line md:block"
            priority
          />
          <Card className="gap-1 py-4">
            <p className="px-5 text-base text-text-secondary">2018 Mac mini, no GPU</p>
            <p className="px-5 font-mono text-base tabular whitespace-nowrap text-accent sm:text-lg">
              qwen3.5:4b · 4.75/5 · 7.96 tok/s
            </p>
          </Card>
        </div>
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
