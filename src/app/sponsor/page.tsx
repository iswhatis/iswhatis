import type { Metadata } from "next";
import { Suspense } from "react";
import { SponsorForm } from "@/components/SponsorForm";
import { getPublicStats, seedFallbackEntries } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sponsor",
  description:
    "Sponsor IsWhatIs: one weekly slot at $150. Closable site bar plus a Sponsored by line in the Tuesday newsletter.",
  alternates: { canonical: "https://iswhatis.org/sponsor" },
};

export default function SponsorPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">One slot a week</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Sponsor IsWhatIs</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Reach people who actually run local models on phones, 8GB laptops, mini PCs,
        and a Pi. One weekly sponsor slot at <span className="font-mono tabular">$150/week</span>.
      </p>

      <Suspense fallback={<StatsGrid entries={seedFallbackEntries().length} pageviews={0} subscribers={0} />}>
        <LiveStats />
      </Suspense>

      <section className="mt-6 border border-line bg-paper-2 p-4 sm:p-5">
        <h2 className="text-lg font-semibold">The offer</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          <li>1 weekly sponsor slot at $150/week</li>
          <li>Closable site-wide sponsor bar linking through /go/your-slug</li>
          <li>“Sponsored by” line in the weekly Tuesday newsletter</li>
        </ul>
        <p className="mt-3 text-sm text-muted">
          No checkout on this page. Send an inquiry and we will confirm the week.
        </p>
      </section>

      <section className="mt-6 border border-line bg-paper-2 p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Get in touch</h2>
        <div className="mt-4">
          <SponsorForm />
        </div>
      </section>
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
    <div className="border border-line bg-paper-2 p-4">
      <div className="font-mono text-3xl font-semibold tabular">{value.toLocaleString("en-US")}</div>
      <div className="mt-1 text-xs uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}
