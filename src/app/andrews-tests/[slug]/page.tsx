import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OwnerTestBars } from "@/components/OwnerTestCharts";
import { loadOwnerTest, loadOwnerTests, type OwnerTestRun } from "@/lib/owner-tests";
import { variantLabel } from "@/lib/variants";

function formatNum(value: number, digits = 2): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(digits).replace(/0+$/, "").replace(/\.$/, "");
}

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
  return (
    <div className="overflow-x-auto border border-line bg-paper-2">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line font-mono text-[11px] uppercase tracking-wider text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Model</th>
            <th className="px-3 py-2 font-medium">Decode tok/s</th>
            <th className="px-3 py-2 font-medium">Prompt tok/s</th>
            <th className="px-3 py-2 font-medium">Peak RAM</th>
            <th className="px-3 py-2 font-medium">Load s</th>
            <th className="px-3 py-2 font-medium">Quiz /5</th>
            <th className="px-3 py-2 font-medium">Practical /5</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id} className="border-b border-line last:border-b-0">
              <td className="px-3 py-2">
                <div className="font-medium">{run.model_name}</div>
                <div className="font-mono text-[11px] text-muted">
                  {formatNum(run.params_b, 2)}B · {run.quantization} · {variantLabel(run.variant_type)}
                </div>
              </td>
              <td className="px-3 py-2 font-mono tabular">{formatNum(run.tokens_per_sec)}</td>
              <td className="px-3 py-2 font-mono tabular">{formatNum(run.prompt_tok_s)}</td>
              <td className="px-3 py-2 font-mono tabular">{formatNum(run.peak_ram_gb ?? 0)} GB</td>
              <td className="px-3 py-2 font-mono tabular">{formatNum(run.load_time_seconds)}</td>
              <td className="px-3 py-2 font-mono tabular">{formatNum(run.quality_score, 2)}/5</td>
              <td className="px-3 py-2 font-mono tabular">{formatNum(run.practical_score, 2)}/5</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-5">
      <p className="text-sm">
        <Link href="/andrews-tests" className="underline underline-offset-4">
          Andrew&apos;s own tests
        </Link>
      </p>
      <section>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Andrew&apos;s own tests</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {test.writeup.heading}
        </h1>
        <p className="mt-3 font-mono text-xs tabular text-muted">
          Tested {test.tested_on} · {test.hardware.device} · {test.software.os} · {test.software.runtime}
        </p>
      </section>

      <article className="max-w-3xl space-y-4 text-sm leading-7 sm:text-base">
        {test.writeup.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="border border-line bg-paper-2 p-4">
          <h2 className="text-sm font-semibold tracking-tight">Hardware</h2>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            <li>{test.hardware.device} ({test.hardware.model_identifier})</li>
            <li>{test.hardware.cpu}, {test.hardware.cores}</li>
            <li>{test.hardware.ram}</li>
            <li>{test.hardware.processor}</li>
          </ul>
        </div>
        <div className="border border-line bg-paper-2 p-4">
          <h2 className="text-sm font-semibold tracking-tight">Software</h2>
          <ul className="mt-2 space-y-1 text-sm text-muted">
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
              <h2 className="text-xl font-semibold tracking-tight">{group.label}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{group.note}</p>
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
        <h2 className="text-xl font-semibold tracking-tight">Method</h2>
        <p className="text-sm leading-7">{test.method.summary}</p>
        <p className="text-sm leading-7">{test.method.prompt_note}</p>
        <p className="text-sm leading-7">{test.method.cache_handling}</p>
        <p className="text-sm leading-7">{test.method.quality}</p>
        <p className="text-sm leading-7">{test.method.thinking}</p>
      </section>
    </main>
  );
}
