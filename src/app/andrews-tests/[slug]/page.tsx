import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MiniBar } from "@/components/MiniBar";
import { OwnerTestBars } from "@/components/OwnerTestCharts";
import { VariantBadge } from "@/components/VariantBadge";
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
  return {
    title: test.title,
    description: test.summary,
    alternates: { canonical: `https://iswhatis.org/andrews-tests/${test.slug}` },
  };
}

function ResultsTable({ runs }: { runs: OwnerTestRun[] }) {
  const winner = [...runs].sort(
    (a, b) => b.practical_score - a.practical_score || b.tokens_per_sec - a.tokens_per_sec,
  )[0];
  const maxSpeed = Math.max(...runs.map((run) => run.tokens_per_sec), 1);
  return (
    <>
    <p className="table-hint">Swipe the table sideways to see every column.</p>
    <div className="table-wrap hidden md:block">
      <table className="leaderboard">
        <thead>
          <tr>
            <th>Model</th>
            <th>Decode tok/s</th>
            <th>Speed</th>
            <th>Prompt tok/s</th>
            <th>Peak RAM</th>
            <th>Load s</th>
            <th>Quiz /5</th>
            <th>Practical /5</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id} className={winner?.id === run.id ? "is-winner" : undefined}>
              <td>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{run.model_name}</span>
                  {winner?.id === run.id ? <span className="badge badge-win">Winner</span> : null}
                  <VariantBadge variant={run.variant_type} />
                </div>
                <div className="mt-1 font-mono text-xs text-muted">
                  {formatNum(run.params_b)}B · {run.quantization}
                </div>
              </td>
              <td className="num text-accent">{formatNum(run.tokens_per_sec)}</td>
              <td className="min-w-28">
                <MiniBar
                  value={run.tokens_per_sec}
                  max={maxSpeed}
                  tone={winner?.id === run.id ? "win" : "runner"}
                />
              </td>
              <td className="num">{formatNum(run.prompt_tok_s)}</td>
              <td className="num">{formatNum(run.peak_ram_gb ?? 0)} GB</td>
              <td className="num">{formatNum(run.load_time_seconds)}</td>
              <td className="num">{formatNum(run.quality_score)}/5</td>
              <td className="num">{formatNum(run.practical_score)}/5</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="mt-3 grid gap-3 md:hidden">
      {runs.map((run) => (
        <article key={`${run.id}-card`} className={`card p-4 ${winner?.id === run.id ? "ring-1 ring-accent" : ""}`}>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{run.model_name}</h3>
            {winner?.id === run.id ? <span className="badge badge-win">Winner</span> : null}
            <VariantBadge variant={run.variant_type} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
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
        </article>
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

  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-8 py-8">
      <p>
        <Link href="/andrews-tests" className="inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline">
          Andrew&apos;s own tests
        </Link>
      </p>
      <section>
        <p className="kicker">Andrew&apos;s own tests</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {test.writeup.heading}
        </h1>
        <p className="mt-3 font-mono text-sm tabular text-muted">
          Tested {test.tested_on} · {test.hardware.device} · {test.software.os} · {test.software.runtime}
        </p>
      </section>

      <article className="max-w-3xl space-y-4 text-base leading-7 text-text-secondary sm:text-lg">
        {test.writeup.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <h2 className="text-base font-semibold tracking-tight">Hardware</h2>
          <ul className="mt-2 space-y-1 text-sm text-text-secondary">
            <li>{test.hardware.device} ({test.hardware.model_identifier})</li>
            <li>{test.hardware.cpu}, {test.hardware.cores}</li>
            <li>{test.hardware.ram}</li>
            <li>{test.hardware.processor}</li>
          </ul>
        </div>
        <div className="card p-4">
          <h2 className="text-base font-semibold tracking-tight">Software</h2>
          <ul className="mt-2 space-y-1 text-sm text-text-secondary">
            <li>{test.software.os}</li>
            <li>{test.software.runtime}</li>
            <li>All {test.software.quantization}</li>
          </ul>
        </div>
      </section>

      {test.comparison_groups.map((group) => {
        const runs = test.runs.filter((run) => run.comparison_group === group.id);
        return (
          <section key={group.id} className="space-y-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">{group.label}</h2>
              <p className="mt-2 max-w-3xl text-base leading-7 text-text-secondary">{group.note}</p>
            </div>
            <ResultsTable runs={runs} />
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
        <h2 className="text-2xl font-semibold tracking-tight">Method</h2>
        <p className="text-base leading-7 text-text-secondary">{test.method.summary}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.prompt_note}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.cache_handling}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.quality}</p>
        <p className="text-base leading-7 text-text-secondary">{test.method.thinking}</p>
      </section>
    </main>
  );
}
