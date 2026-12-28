"use client";

import { useMemo, useState } from "react";
import { ComparisonChart } from "@/components/ComparisonChart";
import { chartsForMatchup, sectionForCategory } from "@/lib/matchup-charts";
import type { EvalModel, MatchupRecord } from "@/lib/types";
import { variantLabel } from "@/lib/variants";

const SECTIONS = [
  { id: "abliteration", label: "Stock vs Heretic vs Obliteratus" },
  { id: "evals", label: "Top-rated <10B evals" },
  { id: "speed", label: "Same-hardware speed" },
] as const;

function sourceLinks(matchup: MatchupRecord): { href: string; label: string }[] {
  const links: { href: string; label: string }[] = [];
  if (matchup.source_url) {
    links.push({
      href: matchup.source_url,
      label: String(matchup.metrics.source_label ?? "Source"),
    });
  }
  const counterpart = matchup.metrics.counterpart_source_url;
  if (typeof counterpart === "string" && counterpart) {
    links.push({ href: counterpart, label: "Counterpart source" });
  }
  return links;
}

function evalEntries(model: EvalModel): string[] {
  if (!model.evals) return [];
  return Object.entries(model.evals).map(([name, value]) => {
    if (typeof value === "number") return `${name.replaceAll("_", " ")} ${value}`;
    return `${name}: abliterated ${value.abliterated} vs stock ${value.stock}`;
  });
}

export function MatchupBoard({
  matchups,
  evalModels,
}: {
  matchups: MatchupRecord[];
  evalModels: EvalModel[];
}) {
  const [section, setSection] = useState<(typeof SECTIONS)[number]["id"]>("abliteration");
  const visible = useMemo(
    () => matchups.filter((matchup) => sectionForCategory(matchup.category) === section),
    [matchups, section],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
          {SECTIONS.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`border px-3 py-1.5 text-sm ${
                  active ? "border-ink bg-ink text-paper-2" : "border-line bg-paper-2 text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
      </div>

      {visible.length === 0 ? (
        <div className="border border-line bg-paper-2 p-4 text-sm text-muted">
          No verified matchups in this section yet.
        </div>
      ) : (
        <div className="space-y-5">
          {visible.map((matchup) => {
            const charts = chartsForMatchup(matchup);
            const notes = typeof matchup.metrics.notes === "string" ? matchup.metrics.notes : null;
            return (
              <article key={matchup.id} className="overflow-hidden rounded-2xl border border-[#242C3B] bg-[#0B0E14] text-[#F4F6FB]">
                <div className="border-b border-[#242C3B] px-4 py-4 sm:px-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#34D399]">
                    {matchup.category.replaceAll("_", " ")}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight">{matchup.title}</h2>
                  {matchup.subtitle ? (
                    <p className="mt-1 text-sm text-[#8E97A8]">{matchup.subtitle}</p>
                  ) : null}
                  {matchup.winner_summary ? (
                    <p className="mt-3 text-sm leading-6 text-[#C5CBD8]">{matchup.winner_summary}</p>
                  ) : null}
                  {notes ? <p className="mt-2 text-sm leading-6 text-[#8E97A8]">{notes}</p> : null}
                </div>
                <div className="grid gap-3 p-4 sm:p-5">
                  {charts.map((chart) => (
                    <ComparisonChart key={chart.id} chart={chart} />
                  ))}
                  <div className="flex flex-wrap gap-3 text-sm">
                    {sourceLinks(matchup).map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#34D399] underline-offset-4 hover:underline"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="rounded-2xl border border-line bg-paper-2 p-4 sm:p-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Eval-only records</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">Published scores without a verified tok/s</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          These 17 records stay on this comparison view. They are not mixed into the hardware speed table.
        </p>
        <div className="mt-4 grid gap-3">
          {evalModels.map((model) => (
            <article key={model.id} className="border border-line bg-paper p-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold">{model.model_name}</h3>
                <span className="border border-line px-2 py-0.5 font-mono text-[11px]">
                  {variantLabel(model.variant_type)}
                </span>
                <span className="font-mono text-[11px] text-muted">{model.params_b}B</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                {model.refusals ? (
                  <li>
                    Refusals {model.refusals}
                    {model.original_refusals ? ` vs original ${model.original_refusals}` : ""}
                    {model.kl_divergence != null ? ` · KL ${model.kl_divergence}` : ""}
                  </li>
                ) : null}
                {evalEntries(model).map((line) => (
                  <li key={line}>{line}</li>
                ))}
                {model.notes ? <li>{model.notes}</li> : null}
              </ul>
              <a
                href={model.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm underline underline-offset-4"
              >
                Source
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
