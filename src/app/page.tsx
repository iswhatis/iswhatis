import { Suspense } from "react";
import Link from "next/link";
import { BenchmarkExplorer } from "@/components/BenchmarkExplorer";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { WhoBeatsWho } from "@/components/WhoBeatsWho";
import { getEntries, getMatchups, seedFallbackEntries, seedFallbackMatchups } from "@/lib/data";

export default function HomePage() {
  const fallbackEntries = seedFallbackEntries();
  const fallbackMatchups = seedFallbackMatchups();
  return (
    <>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-5">
        <section>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
            Local LLM device matcher
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Real local LLM speeds on real hardware. No hype—just what actually runs.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
            Sourced tok/s for models under 10B on phones, laptops, mini PCs, and a
            Raspberry Pi. Filter by the machine you actually own, or by stock,
            barebones, abliterated, Heretic, and uncensored variants.
          </p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <Link href="/andrews-tests" className="underline underline-offset-4">
              Andrew&apos;s own tests
            </Link>
            <Link href="/matchups" className="underline underline-offset-4">
              Who Beats Who matchups
            </Link>
          </p>
        </section>
        <Suspense
          fallback={
            <>
              <WhoBeatsWho matchups={fallbackMatchups} entries={fallbackEntries} />
              <BenchmarkExplorer entries={fallbackEntries} />
            </>
          }
        >
          <LiveExplorer />
        </Suspense>
        <NewsletterSignup />
      </main>
    </>
  );
}

async function LiveExplorer() {
  const [entries, matchups] = await Promise.all([getEntries(), getMatchups()]);
  return (
    <>
      <WhoBeatsWho matchups={matchups} entries={entries} />
      <BenchmarkExplorer entries={entries} />
    </>
  );
}
