import type { Metadata } from "next";
import Link from "next/link";
import { loadOwnerTests } from "@/lib/owner-tests";

export const metadata: Metadata = {
  title: "Andrew's own tests",
  description:
    "Owner-verified local LLM benchmarks run by Andrew on named hardware. First-party tests with method notes, speed, and quality scores.",
  alternates: { canonical: "https://iswhatis.org/andrews-tests" },
};

export default function AndrewsTestsPage() {
  const tests = loadOwnerTests();
  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-6 py-8">
      <section>
        <p className="kicker">Andrew&apos;s own tests</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          These are the runs I did myself.
        </h1>
        <p className="lede mt-3">
          First-party tests on named hardware. Each write-up includes the machine,
          method, measured numbers, and the approved findings. Future tests, including
          phones, can land here the same way.
        </p>
      </section>
      <div className="grid gap-3">
        {tests.map((test) => (
          <article key={test.slug} className="card p-4 sm:p-5">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">
              {test.tested_on} · {test.runs.length} runs
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">{test.title}</h2>
            <p className="mt-2 text-base leading-7 text-text-secondary">{test.summary}</p>
            <p className="mt-4">
              <Link href={`/andrews-tests/${test.slug}`} className="btn btn-primary">
                Open the {test.hardware.device} write-up
              </Link>
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
