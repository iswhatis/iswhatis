import Link from "next/link";
import { ChartImage } from "@/components/ChartImage";
import { MiniBar } from "@/components/MiniBar";
import { SitePhoto } from "@/components/SitePhoto";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SITE_PHOTOS } from "@/data/site-photos";
import { loadOwnerTests } from "@/lib/owner-tests";
import { loadQuickLook1 } from "@/lib/quicklook";

export function OwnerTestsFeature() {
  const data = loadQuickLook1();
  const earlier = loadOwnerTests()[0];
  const ranked = [...data.models]
    .filter((model) => model.tool_support && model.with_tool)
    .sort((a, b) => (b.with_tool?.total ?? 0) - (a.with_tool?.total ?? 0) || b.no_tool.total - a.no_tool.total);

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="border-b border-line px-4 py-5 sm:px-6">
        <p className="kicker">Andrew&apos;s own tests</p>
        <h2 className="mt-2 max-w-3xl section-title">
          My latest test: do small models know when to use a calculator?
        </h2>
        <p className="lede mt-3">
          Quick Look #1 is a 10-prompt notebook check on the same 2018 Mac mini. I asked each
          model the same questions with no tool, then with a calculator described in one plain
          sentence.
        </p>
      </div>
      <div className="px-4 pt-4 sm:px-6">
        <figure className="overflow-hidden rounded-2xl border border-line">
          <SitePhoto
            photo={SITE_PHOTOS.macMini}
            sizes="(max-width: 767px) 100vw, 1080px"
            fetchPriority="low"
            className="feature-photo"
          />
        </figure>
      </div>
      <div className="chart-bleed px-4 pt-4 sm:px-6">
        <ChartImage slug="quick-look-1" fetchPriority="low" />
      </div>
      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            {data.tested_on} · 2018 Mac mini · 10 prompts
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight">{data.title}</h3>
          <p className="mt-3 text-base leading-7 text-text-secondary">
            llama3.2:3b went from 1/10 to 5/10 with the calculator. qwen3.5:4b went from 8/10 to
            5/10. {data.subtitle}.
          </p>
          <div className="mt-4 rounded-2xl border border-accent bg-accent-dim p-4">
            <p className="text-sm text-accent">Largest calculator gain on this tiny set</p>
            <p className="mt-1 text-lg font-semibold">llama3.2:3b</p>
            <p className="mt-1 font-mono text-sm tabular text-text-secondary">
              1/10 no tool · 5/10 with calculator · calculator questions 0/6 → 4/6
            </p>
          </div>
          <p className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/andrews-tests/quick-look-1">Read Quick Look #1</Link>
            </Button>
            {earlier ? (
              <Button asChild variant="secondary">
                <Link href={`/andrews-tests/${earlier.slug}`}>Earlier Mac mini write-up</Link>
              </Button>
            ) : null}
          </p>
        </div>
        <ol className="space-y-3">
          {ranked.slice(0, 5).map((model, index) => (
            <li key={model.id}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <p className="flex min-w-0 flex-wrap items-center gap-2 font-semibold">
                  <span className="font-mono text-sm text-muted">{index + 1}</span>
                  <span className="truncate">{model.id}</span>
                </p>
                <span className="font-mono text-sm tabular text-accent">
                  {model.no_tool.total}/10 → {model.with_tool?.total}/10
                </span>
              </div>
              <MiniBar value={model.with_tool?.total ?? 0} max={10} tone={index === 0 ? "win" : "runner"} />
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
