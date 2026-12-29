import type { Metadata } from "next";
import { Suspense } from "react";
import { SponsorForm } from "@/components/SponsorForm";
import { Card } from "@/components/ui/card";
import { getPublicStats, seedFallbackEntries } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sponsor",
  description:
    "Sponsor IsWhatIs: one weekly slot at $150. Closable site bar plus a Sponsored by line in the Tuesday newsletter.",
  alternates: { canonical: "https://iswhatis.org/sponsor" },
  openGraph: {
    title: "Sponsor",
    description: "One weekly sponsor slot on IsWhatIs.",
    url: "https://iswhatis.org/sponsor",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sponsor",
    description: "One weekly sponsor slot on IsWhatIs.",
  },
};

export default function SponsorPage() {
  return (
    <main id="main" className="wrap max-w-3xl flex-1 py-12">
      <p className="kicker">Optional, and low-key</p>
      <h1 className="mt-3 display">If you want to support the notebook</h1>
      <p className="lede mt-3">
        This site is a hobby. There is one weekly sponsor slot at{" "}
        <span className="font-mono tabular">$150/week</span> if a relevant tool wants to sit
        quietly next to the notes. No checkout here — just a message.
      </p>

      <Suspense fallback={<StatsGrid entries={seedFallbackEntries().length} pageviews={0} subscribers={0} />}>
        <LiveStats />
      </Suspense>

      <Card className="mt-6 gap-3 py-5">
        <h2 className="px-5 text-lg font-semibold">What a sponsor gets</h2>
        <div className="px-5">
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-text-secondary">
          <li>1 weekly sponsor slot at $150/week</li>
          <li>Closable site-wide sponsor bar linking through /go/your-slug</li>
          <li>“Sponsored by” line in the weekly Tuesday newsletter</li>
        </ul>
        <p className="mt-3 text-base text-muted">
          No checkout on this page. Send an inquiry and I will confirm the week.
        </p>
        </div>
      </Card>

      <Card className="mt-6 gap-3 py-5">
        <h2 className="px-5 text-lg font-semibold">Get in touch</h2>
        <div className="px-5">
          <SponsorForm />
        </div>
      </Card>
    </main>
  );
}

async function LiveStats() {
  const stats = await getPublicStats();
  return (
    <StatsGrid
      entries={stats.verified_entries}
      pageviews={stats.pageviews_total}
      subscribers={stats.newsletter_subscribers}
    />
  );
}

function StatsGrid({
  entries,
  pageviews,
  subscribers,
}: {
  entries: number;
  pageviews: number;
  subscribers: number;
}) {
  return (
    <section className="mt-6 grid gap-3 sm:grid-cols-3">
      <Stat label="Verified entries" value={entries} />
      <Stat label="Total pageviews" value={pageviews} />
      <Stat label="Newsletter subscribers" value={subscribers} />
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-tile">
      <div className="font-mono text-3xl font-semibold tabular">{value.toLocaleString("en-US")}</div>
      <div className="mt-1 text-sm text-muted">{label}</div>
    </div>
  );
}
