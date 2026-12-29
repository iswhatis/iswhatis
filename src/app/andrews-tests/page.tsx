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
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-5">
      <section>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Andrew&apos;s own tests</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          Owner-verified runs on named hardware.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
          First-party tests from the site owner. Each write-up includes the machine,
          method, measured numbers, and the approved findings. Future owner tests,
          including phones, can be added the same way.
        </p>
      </section>
      <div className="grid gap-3">
        {tests.map((test) => (
          <article key={test.slug} className="border border-line bg-paper-2 p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {test.tested_on} · {test.runs.length} runs
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight">{test.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{test.summary}</p>
            <p className="mt-3 text-sm">
              <Link href={`/andrews-tests/${test.slug}`} className="underline underline-offset-4">
                Open the {test.hardware.device} write-up
              </Link>
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
