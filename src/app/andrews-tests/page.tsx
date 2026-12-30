import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChartImage } from "@/components/ChartImage";
import { SitePhoto } from "@/components/SitePhoto";
import { WinnerBadge } from "@/components/WinnerBadge";
import { SITE_PHOTOS } from "@/data/site-photos";
import { formatNum } from "@/lib/format";
import { loadOwnerTests } from "@/lib/owner-tests";
import { loadQuickLook1 } from "@/lib/quicklook";

export const metadata: Metadata = {
  title: "Andrew's own tests",
  description:
    "Owner-verified local LLM benchmarks run by Andrew on named hardware. First-party tests with method notes, speed, and quality scores.",
  alternates: { canonical: "https://iswhatis.org/andrews-tests" },
  openGraph: {
    title: "Andrew's own tests",
    description: "First-party local LLM tests on named hardware, starting with a 2018 Mac mini and no GPU.",
    url: "https://iswhatis.org/andrews-tests",
    images: [{ url: "/charts/mac-mini.png?v=20261230a", width: 1600, height: 900, alt: "Mac mini chart: qwen3.5:4b scored 4.75/5 practical at 7.96 tok/s, while faster gemma3:1b scored 2/5 at 26.15 tok/s." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Andrew's own tests",
    description: "First-party local LLM tests on named hardware, starting with a 2018 Mac mini and no GPU.",
    images: ["/charts/mac-mini.png?v=20261230a"],
  },
};

export default function AndrewsTestsPage() {
  const tests = loadOwnerTests();
  const quickLook = loadQuickLook1();
  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-12 py-12">
      <section>
        <p className="kicker">Andrew&apos;s own tests</p>
        <h1 className="mt-3 max-w-3xl display">
          These are the runs I did myself.
        </h1>
        <p className="lede mt-3">
          First-party tests on named hardware. Each write-up includes the machine,
          method, measured numbers, and the approved findings. Future tests, including
          phones, can land here the same way.
        </p>
      </section>
      <div className="grid gap-4">
        <Card className="gap-3 py-5">
          <div className="px-5 max-md:px-0">
            <figure className="overflow-hidden rounded-2xl border border-line">
              <SitePhoto
                photo={SITE_PHOTOS.macMini}
                sizes="(max-width: 767px) 100vw, 1080px"
                className="feature-photo"
              />
            </figure>
            <div className="mt-4">
              <ChartImage slug="smart-enough-calculator" />
            </div>
          </div>
          <p className="px-5 font-mono text-xs uppercase tracking-wider text-muted">
            {quickLook.tested_on} · 10 prompts · {quickLook.subtitle}
          </p>
          <h2 className="px-5 section-title">{quickLook.title}</h2>
          <p className="px-5 text-base leading-7 text-text-secondary">
            Same 2018 Mac mini, CPU only. llama3.2:3b went from 1/10 to 5/10 with a calculator.
            qwen3.5:4b went from 8/10 to 5/10. Gemma 3 had no tool support in Ollama.
          </p>
          <p className="px-5">
            <Button asChild>
              <Link href="/andrews-tests/smart-enough-calculator">Open the write-up</Link>
            </Button>
          </p>
        </Card>
        {tests.map((test) => {
          const nine = test.runs.filter((run) => run.comparison_group === "original-nine");
          const winner = [...nine].sort(
            (a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec,
          )[0];
          return (
            <Card key={test.slug} className="gap-3 py-5">
              {test.slug === "mac-mini-2018" ? (
                <div className="px-5 max-md:px-0">
                  <figure className="overflow-hidden rounded-2xl border border-line">
                    <SitePhoto
                      photo={SITE_PHOTOS.macMini}
                      sizes="(max-width: 767px) 100vw, 1080px"
                      className="feature-photo"
                    />
                  </figure>
                  <div className="mt-4">
                    <ChartImage slug="mac-mini" />
                  </div>
                </div>
              ) : null}
              <p className="px-5 font-mono text-xs uppercase tracking-wider text-muted">
                {test.tested_on} · {test.runs.length} runs
              </p>
              <h2 className="px-5 section-title">{test.title}</h2>
              <p className="px-5 text-base leading-7 text-text-secondary">{test.summary}</p>
              {winner ? (
                <p className="flex flex-wrap items-center gap-2 px-5 text-base text-text-secondary">
                  <WinnerBadge />
                  {winner.model_name} · {formatNum(winner.practical_score)}/5 practical ·{" "}
                  {formatNum(winner.tokens_per_sec)} tok/s on {test.hardware.device}
                </p>
              ) : null}
              <p className="px-5">
                <Button asChild>
                  <Link href={`/andrews-tests/${test.slug}`}>
                    Open the {test.hardware.device} write-up
                  </Link>
                </Button>
              </p>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
