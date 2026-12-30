import type { Metadata } from "next";
import { ChevronRight, Cpu } from "lucide-react";
import Link from "next/link";
import { ChartImage } from "@/components/ChartImage";
import { FurtherReading } from "@/components/FurtherReading";
import { SitePhoto } from "@/components/SitePhoto";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SITE_PHOTOS } from "@/data/site-photos";
import { loadQuickLook1, scoreLabel, type QuickLookModel } from "@/lib/quicklook";

const PAGE_URL = "https://iswhatis.org/andrews-tests/smart-enough-calculator";
const TITLE = "Smart enough to use a calculator?";
const DESCRIPTION =
  "10 prompts, not a full benchmark. llama3.2:3b went from 1/10 to 5/10 with a calculator. qwen3.5:4b went from 8/10 to 5/10.";
const CHART_ALT =
  "Paired bars out of 10. llama3.2:3b rose from 1/10 with no tool to 5/10 with a calculator. qwen3.5:4b fell from 8/10 to 5/10. Gemma models are marked no tool support.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    images: [{ url: "/charts/smart-enough-calculator.png?v=20261230b", width: 1600, height: 900, alt: CHART_ALT }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/charts/smart-enough-calculator.png?v=20261230b"],
  },
};

function pairLabel(model: QuickLookModel, key: "calculator" | "theory" | "total"): string {
  const left = scoreLabel(model.no_tool, key);
  if (!model.tool_support || !model.with_tool) return `${left} · no tool support`;
  return `${left} → ${scoreLabel(model.with_tool, key)}`;
}

function FamilyTable({ family, models }: { family: string; models: QuickLookModel[] }) {
  return (
    <section className="space-y-3">
      <h3 className="text-xl font-semibold tracking-tight">{family}</h3>
      <p className="table-hint">Swipe the table sideways to see every column.</p>
      <div className="table-wrap hidden md:block">
        <Table containerLabel={`${family} calculator scores`}>
          <TableHeader>
            <TableRow>
              <TableHead>Model</TableHead>
              <TableHead>Calculator /6</TableHead>
              <TableHead>Theory /4</TableHead>
              <TableHead>Total /10</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {models.map((model) => (
              <TableRow key={model.id}>
                <TableCell>
                  <div className="font-medium">{model.id}</div>
                  <div className="mt-1 font-mono text-xs text-muted">{model.size}</div>
                </TableCell>
                <TableCell className="num">{pairLabel(model, "calculator")}</TableCell>
                <TableCell className="num">{pairLabel(model, "theory")}</TableCell>
                <TableCell className="num text-accent">{pairLabel(model, "total")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-3 grid gap-3 md:hidden">
        {models.map((model) => (
          <Card key={`${model.id}-card`} className="gap-3 py-4">
            <div className="px-4">
              <h4 className="font-semibold">{model.id}</h4>
              <p className="mt-1 font-mono text-xs text-muted">{model.size}</p>
            </div>
            <dl className="grid grid-cols-1 gap-2 px-4 text-base">
              <div>
                <dt className="text-muted">Calculator /6</dt>
                <dd className="font-mono tabular">{pairLabel(model, "calculator")}</dd>
              </div>
              <div>
                <dt className="text-muted">Theory /4</dt>
                <dd className="font-mono tabular">{pairLabel(model, "theory")}</dd>
              </div>
              <div>
                <dt className="text-muted">Total /10</dt>
                <dd className="font-mono tabular text-accent">{pairLabel(model, "total")}</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default function QuickLook1Page() {
  const data = loadQuickLook1();
  const uniqueQuestions = data.problems.filter((problem) => problem.wording === "A");

  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-12 py-12">
      <nav aria-label="Breadcrumb" className="flex min-h-11 items-center gap-2 text-base text-muted">
        <Link href="/andrews-tests" className="inline-flex min-h-11 items-center text-accent underline-offset-4 hover:underline">
          My tests
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span className="text-text-secondary">Smart enough to use a calculator?</span>
      </nav>

      <section>
        <p className="kicker">Andrew&apos;s own tests</p>
        <h1 className="mt-3 max-w-3xl display">Smart enough to use a calculator?</h1>
        <p className="lede mt-3">{data.subtitle}</p>
        <p className="mt-3 inline-flex items-center gap-2 font-mono text-base tabular text-muted">
          <Cpu className="size-4" aria-hidden="true" />
          Tested {data.tested_on} · {data.started_label} to {data.finished_label} · 2018 Mac mini · CPU only
        </p>
        <figure className="mt-6 overflow-hidden rounded-2xl border border-line">
          <SitePhoto
            photo={SITE_PHOTOS.macMini}
            preload
            sizes="(max-width: 767px) 100vw, 1120px"
            className="writeup-photo"
          />
        </figure>
      </section>

      <ChartImage slug="smart-enough-calculator" />

      <article className="max-w-3xl space-y-4 text-base leading-7 text-text-secondary sm:text-lg">
        <h2 className="section-title text-text">The question</h2>
        <p>
          I wanted a small, honest check: if I hand a local model a calculator and describe it in a
          plain way, does the model use it when the arithmetic is messy, and leave it alone when the
          question is really about the math?
        </p>
        <p>
          This is a notebook page from one night on my Mac mini. Ten prompts is enough to see a few
          habits. It is not a ranking I would tattoo on a model card.
        </p>
      </article>

      <section className="max-w-3xl space-y-3">
        <h2 className="section-title">Setup, in plain English</h2>
        <p className="text-base leading-7 text-text-secondary">
          Five questions, each asked in two wordings, so 10 prompts. Three questions need a
          calculator. Two are math-theory questions a calculator does not really help with. I ran
          every prompt twice for models that can call tools: once with no tool, and once with a
          calculator described only as &quot;{data.settings.tool_description}&quot;
        </p>
        <p className="text-base leading-7 text-text-secondary">
          Settings stayed the same: temperature {data.settings.temperature}, seed {data.settings.seed},
          context {data.settings.num_ctx}, a {data.settings.num_predict}-token cap, {data.settings.num_thread}{" "}
          threads, thinking {data.settings.thinking}. The machine was my 2018 Intel i7 Mac mini, CPU
          only. Scoring was strict exact match, and the last line had to use the ANSWER: prefix.
          The run started at {data.started_label} and finished at {data.finished_label} on
          December 30, 2026.
        </p>
        <p className="text-base leading-7 text-text-secondary">
          Gemma 3 1B and Gemma 3 4B do not support tool calling in Ollama, so they only have a
          no-tool score. The earlier speed and quiz notes from the same machine are in the{" "}
          <Link href="/andrews-tests/mac-mini-2018" className="text-accent underline-offset-4 hover:underline">
            Mac mini write-up
          </Link>
          .
        </p>
        <ol className="list-decimal space-y-2 pl-5 text-base leading-7 text-text-secondary">
          {uniqueQuestions.map((problem) => (
            <li key={problem.id}>
              <span className="font-medium text-text">
                Q{problem.question_id} · {problem.category === "calculator" ? "calculator" : "theory"}
              </span>
              {": "}
              {problem.question} Expected {problem.answer}.
            </li>
          ))}
        </ol>
        <p className="text-base leading-7 text-text-secondary">
          Per-prompt scores are in{" "}
          <a href={data.csv_path} className="text-accent underline-offset-4 hover:underline">
            this CSV
          </a>
          .
        </p>
      </section>

      <section className="space-y-8">
        <div>
          <h2 className="section-title">Results</h2>
          <p className="mt-2 max-w-3xl text-base leading-7 text-text-secondary">
            Each cell is no tool, then with the calculator. Totals are out of 10.
          </p>
        </div>
        {data.families.map((family) => (
          <FamilyTable
            key={family.name}
            family={family.name}
            models={family.models.flatMap((id) => {
              const model = data.models.find((item) => item.id === id);
              return model ? [model] : [];
            })}
          />
        ))}
      </section>

      <section className="max-w-3xl space-y-3">
        <h2 className="section-title">What I noticed</h2>
        <ul className="list-disc space-y-3 pl-5 text-base leading-7 text-text-secondary">
          <li>
            The calculator helped most models on the arithmetic. llama3.2:3b went from 0/6 to 4/6
            on the calculator questions, and from 1/10 to 5/10 overall.
          </li>
          <li>
            qwen3.5:4b was the strongest no-tool run at 8/10, then scored 5/10 with the calculator
            available. On this tiny set, the tool made that model worse.
          </li>
          <li>
            Some models reached for the calculator on theory questions, where it does not help.
            qwen2.5:7b called it on 3 of 4 theory prompts. llama3.2:3b called it on all 4.
          </li>
          <li>
            phi4-mini never called the calculator, even on the arithmetic questions. Its score
            stayed 2/10 in both arms.
          </li>
        </ul>
      </section>

      <section className="max-w-3xl space-y-4">
        <h2 className="section-title">One clean call, one miss</h2>
        <Card className="gap-2 py-5">
          <h3 className="px-5 text-base font-semibold tracking-tight">A good tool call</h3>
          <p className="px-5 text-base leading-7 text-text-secondary">
            llama3.2:3b, calculator arm, Q1A. It asked the calculator for{" "}
            <code className="font-mono text-sm text-text">{data.examples.good.tool}</code>, got{" "}
            {data.examples.good.tool_result}, and finished with:
          </p>
          <blockquote className="mx-5 rounded-xl border border-line bg-bg-inset px-4 py-3 font-mono text-sm text-text">
            {data.examples.good.quote}
          </blockquote>
        </Card>
        <Card className="gap-2 py-5">
          <h3 className="px-5 text-base font-semibold tracking-tight">A failure after a correct tool result</h3>
          <p className="px-5 text-base leading-7 text-text-secondary">
            qwen2.5:7b, calculator arm, Q1A. The first call,{" "}
            <code className="font-mono text-sm text-text">{data.examples.failure.first_tool}</code>,
            already returned {data.examples.failure.first_result}. The model then called the
            calculator again with different numbers and finished with:
          </p>
          <blockquote className="mx-5 rounded-xl border border-line bg-bg-inset px-4 py-3 font-mono text-sm text-text">
            {data.examples.failure.quote}
          </blockquote>
        </Card>
      </section>

      <section className="max-w-3xl space-y-3">
        <h2 className="section-title">Caveats</h2>
        <ul className="list-disc space-y-3 pl-5 text-base leading-7 text-text-secondary">
          <li>
            Scoring was strict. Four completed replies had the right number and still scored wrong
            because they skipped the ANSWER: prefix: qwen3:1.7b with the tool on Q4B, gemma3:4b
            with no tool on Q1A, and qwen2.5:1.5b with the tool on Q1A and Q4B.
          </li>
          <li>
            {data.observations.truncations} responses hit the 2048-token cap. qwen3:4b accounted
            for most of those, after long visible reasoning even with thinking turned off.
          </li>
          <li>
            Three prompts tried a fourth tool round and were stopped: qwen3.5:4b with the tool on
            Q3B, and qwen2.5:7b with the tool on Q1B and Q2B.
          </li>
          <li>
            The Mac mini throttled. Minute-by-minute CPU speed limit samples ran from{" "}
            {data.observations.cpu_monitor.min}% to {data.observations.cpu_monitor.max}%, averaging{" "}
            {data.observations.cpu_monitor.avg}%. {data.observations.cpu_monitor.below_100} of{" "}
            {data.observations.cpu_monitor.samples} samples were below 100%.
          </li>
          <li>
            Ten prompts, one machine, one night. I would not treat these totals as a general
            ranking of small models.
          </li>
        </ul>
      </section>

      <FurtherReading page="smart-enough-calculator" />
    </main>
  );
}
