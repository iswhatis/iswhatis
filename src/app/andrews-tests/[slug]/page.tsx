import type { Metadata } from "next";
import { ChevronRight, Cpu } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChartImage } from "@/components/ChartImage";
import { FurtherReading } from "@/components/FurtherReading";
import { Glossary } from "@/components/Glossary";
import { MiniBar } from "@/components/MiniBar";
import { OwnerTestBars } from "@/components/OwnerTestCharts";
import { SitePhoto } from "@/components/SitePhoto";
import { SITE_PHOTOS } from "@/data/site-photos";
import { VariantBadge } from "@/components/VariantBadge";
import { WinnerBadge } from "@/components/WinnerBadge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNum } from "@/lib/format";
import { loadOwnerTest, loadOwnerTests, type OwnerTestRun } from "@/lib/owner-tests";

export function generateStaticParams() {
  return loadOwnerTests().map((test) => ({ slug: test.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const test = loadOwnerTest(slug);
  if (!test) return { title: "Andrew's own tests" };
  const title = "9 small AI models on a 2018 Mac mini with no GPU";
  const description = "qwen3.5:4b scored 4.75/5 at 7.96 tok/s. Full results and method.";
  return {
    title,
    description,
    alternates: { canonical: `https://iswhatis.org/andrews-tests/${test.slug}` },
    openGraph: {
      title,
      description,
      url: `https://iswhatis.org/andrews-tests/${test.slug}`,
      images: [{ url: "/charts/mac-mini.png?v=20261230a", width: 1600, height: 900, alt: "Mac mini chart: qwen3.5:4b scored 4.75/5 practical at 7.96 tok/s, while faster gemma3:1b scored 2/5 at 26.15 tok/s." }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/charts/mac-mini.png?v=20261230a"],
    },
  };
}

function ResultsTable({ runs, label }: { runs: OwnerTestRun[]; label: string }) {
  const winner = [...runs].sort(
    (a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec,
  )[0];
  const maxSpeed = Math.max(...runs.map((run) => run.tokens_per_sec), 1);
  return (
    <>
    <p className="table-hint">Swipe the table sideways to see every column.</p>
    <div className="table-wrap hidden md:block">
      <Table containerLabel={`${label} results`}>
        <TableHeader>
          <TableRow>
            <TableHead>Model</TableHead>
            <TableHead>Decode tok/s</TableHead>
            <TableHead>Speed</TableHead>
            <TableHead>Prompt tok/s</TableHead>
            <TableHead>Peak RAM</TableHead>
            <TableHead>Load s</TableHead>
            <TableHead>Quiz /5</TableHead>
            <TableHead>Practical /5</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {runs.map((run) => (
            <TableRow key={run.id} className={winner?.id === run.id ? "is-winner" : undefined}>
              <TableCell>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{run.model_name}</span>
                  {winner?.id === run.id ? <WinnerBadge /> : null}
                  <VariantBadge variant={run.variant_type} />
                </div>
                <div className="mt-1 font-mono text-xs text-muted">
                  {formatNum(run.params_b)}B · {run.quantization}
                </div>
              </TableCell>
              <TableCell className="num text-accent">{formatNum(run.tokens_per_sec)}</TableCell>
              <TableCell className="min-w-28">
                <MiniBar
                  value={run.tokens_per_sec}
                  max={maxSpeed}
                  tone={winner?.id === run.id ? "win" : "runner"}
                />
              </TableCell>
              <TableCell className="num">{formatNum(run.prompt_tok_s)}</TableCell>
              <TableCell className="num">{formatNum(run.peak_ram_gb ?? 0)} GB</TableCell>
              <TableCell className="num">{formatNum(run.load_time_seconds)}</TableCell>
              <TableCell className="num">{formatNum(run.quality_score)}/5</TableCell>
              <TableCell className="num">{formatNum(run.practical_score)}/5</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <div className="mt-3 grid gap-3 md:hidden">
      {runs.map((run) => (
        <Card key={`${run.id}-card`} className={`gap-3 py-4 ${winner?.id === run.id ? "ring-1 ring-accent" : ""}`}>
          <div className="flex flex-wrap items-center gap-2 px-4">
            <h3 className="font-semibold">{run.model_name}</h3>
            {winner?.id === run.id ? <WinnerBadge /> : null}
            <VariantBadge variant={run.variant_type} />
          </div>
          <dl className="mt-1 grid grid-cols-2 gap-2 px-4 text-base">
            <div>
              <dt className="text-muted">Decode tok/s</dt>
              <dd className="font-mono tabular text-accent">{formatNum(run.tokens_per_sec)}</dd>
            </div>
            <div>
              <dt className="text-muted">Practical /5</dt>
              <dd className="font-mono tabular">{formatNum(run.practical_score)}/5</dd>
            </div>
            <div>
              <dt className="text-muted">Quiz /5</dt>
              <dd className="font-mono tabular">{formatNum(run.quality_score)}/5</dd>
            </div>
          </dl>
          <details className="px-4 text-base text-text-secondary">
            <summary className="min-h-11 cursor-pointer">More stats</summary>
            <dl className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <dt className="text-muted">Peak RAM</dt>
                <dd className="font-mono tabular">{formatNum(run.peak_ram_gb ?? 0)} GB</dd>
              </div>
              <div>
                <dt className="text-muted">Prompt tok/s</dt>
                <dd className="font-mono tabular">{formatNum(run.prompt_tok_s)}</dd>
              </div>
              <div>
                <dt className="text-muted">Load s</dt>
                <dd className="font-mono tabular">{formatNum(run.load_time_seconds)}</dd>
              </div>
            </dl>
          </details>
        </Card>
      ))}
    </div>
    </>
  );
}

export default async function OwnerTestPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const test = loadOwnerTest(slug);
  if (!test) notFound();
  const nine = test.runs.filter((run) => run.comparison_group === "original-nine");
  const winner = [...nine].sort(
    (a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec,
  )[0];
  const runnerUp = [...nine].sort(
    (a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec,
  )[1];

  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-12 py-12">
      <nav aria-label="Breadcrumb" className="flex min-h-11 items-center gap-2 text-base text-muted">
        <Link href="/andrews-tests" className="inline-flex min-h-11 items-center text-accent underline-offset-4 hover:underline">
          My tests
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span className="text-text-secondary">{test.hardware.device}</span>
      </nav>
      <section>
        <p className="kicker">Andrew&apos;s own tests</p>
        <h1 className="mt-3 max-w-3xl display">
          {test.writeup.heading}
        </h1>
        <p className="mt-3 inline-flex items-center gap-2 font-mono text-base tabular text-muted">
          <Cpu className="size-4" aria-hidden="true" />
          Tested {test.tested_on} · {test.hardware.device} · {test.software.os} · {test.software.runtime}
        </p>
        {slug === "mac-mini-2018" ? (
          <figure className="mt-6 overflow-hidden rounded-2xl border border-line">
            <SitePhoto
              photo={SITE_PHOTOS.macMini}
              preload
              sizes="(max-width: 767px) 100vw, 1120px"
              className="writeup-photo"
            />
          </figure>
        ) : null}
        {winner ? (
          <Card className="mt-6 gap-2 py-5">
            <div className="flex flex-wrap items-center gap-2 px-5">
              <WinnerBadge />
              <p className="text-base text-text-secondary">
                Highest practical score in the original nine, on {test.hardware.cpu}, CPU only
              </p>
            </div>
            <p className="px-5 text-xl font-semibold tracking-tight">{winner.model_name}</p>
            <p className="px-5 font-mono text-base tabular text-text-secondary">
              {formatNum(winner.practical_score)}/5 practical · {formatNum(winner.tokens_per_sec)} tok/s · quiz{" "}
              {formatNum(winner.quality_score)}/5
              {runnerUp
                ? ` · ahead of ${runnerUp.model_name} at ${formatNum(runnerUp.practical_score)}/5`
                : ""}
            </p>
          </Card>
        ) : null}
      </section>

      {slug === "mac-mini-2018" ? <ChartImage slug="mac-mini" /> : null}
      <Glossary />

      <article className="max-w-3xl space-y-4 text-base leading-7 text-text-secondary sm:text-lg">
        {test.writeup.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>

      <section className="grid gap-3 sm:grid-cols-2">
        <Card className="gap-2 py-5">
          <h2 className="px-5 text-base font-semibold tracking-tight">Hardware</h2>
          <ul className="space-y-1 px-5 text-base text-text-secondary">
            <li>{test.hardware.device} ({test.hardware.model_identifier})</li>
            <li>{test.hardware.cpu}, {test.hardware.cores}</li>
            <li>{test.hardware.ram}</li>
            <li>{test.hardware.processor}</li>
          </ul>
        </Card>
        <Card className="gap-2 py-5">
          <h2 className="px-5 text-base font-semibold tracking-tight">Software</h2>
          <ul className="space-y-1 px-5 text-base text-text-secondary">
            <li>{test.software.os}</li>
            <li>{test.software.runtime}</li>
            <li>All {test.software.quantization}</li>
          </ul>
        </Card>
      </section>

      {test.comparison_groups.map((group) => {
        const runs = test.runs.filter((run) => run.comparison_group === group.id);
        return (
          <section key={group.id} className="space-y-3">
            <div>
              <h2 className="section-title">{group.label}</h2>
              <p className="mt-2 max-w-3xl text-base leading-7 text-text-secondary">{group.note}</p>
            </div>
            <ResultsTable runs={runs} label={group.label} />
            <div className="grid gap-3 lg:grid-cols-2">
              <OwnerTestBars
                title="Decode tok/s"
                unit=""
                rows={runs.map((run) => ({ label: run.model_name, value: run.tokens_per_sec }))}
              />
              <OwnerTestBars
                title="Practical /5"
                unit=""
                rows={runs.map((run) => ({ label: run.model_name, value: run.practical_score }))}
              />
            </div>
          </section>
        );
      })}

      <section className="max-w-3xl space-y-3">
        <h2 className="section-title">Method</h2>
        <p className="text-base leading-7 text-text-secondary">{test.method.summary}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.prompt_note}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.cache_handling}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.quality}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.thinking}</p>
      </section>

      <FurtherReading page={slug} />
    </main>
  );
}
