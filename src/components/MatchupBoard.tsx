"use client";

import { useMemo, useState } from "react";
import { ComparisonChart } from "@/components/ComparisonChart";
import { VariantBadge } from "@/components/VariantBadge";
import { chartsForMatchup, sectionForCategory } from "@/lib/matchup-charts";
import { verdictForMatchup } from "@/lib/matchup-verdict";
import type { EvalModel, MatchupRecord } from "@/lib/types";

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
        {SECTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`chip ${section === item.id ? "is-active" : ""}`}
            aria-pressed={section === item.id}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">No verified matchups in this section yet.</div>
      ) : (
        <div className="space-y-5">
          {visible.map((matchup) => {
            const charts = chartsForMatchup(matchup);
            const notes = typeof matchup.metrics.notes === "string" ? matchup.metrics.notes : null;
            const verdict = verdictForMatchup(matchup);
            return (
              <article key={matchup.id} className="card overflow-hidden">
                <div className="border-b border-line px-4 py-4 sm:px-5">
                  <p className="kicker">{matchup.category.replaceAll("_", " ")}</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">{verdict.headline}</h2>
                  <p className="mt-1 text-sm text-muted">{matchup.title}</p>
                  {matchup.subtitle ? (
                    <p className="mt-1 text-sm text-text-secondary">{matchup.subtitle}</p>
                  ) : null}
                  {verdict.winner && verdict.loser ? (
                    <div className="verdict mt-4">
                      <div className={`fighter ${verdict.tied ? "" : "is-winner"}`}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm text-muted">{verdict.tied ? "Tied" : "Winner"}</p>
                          {!verdict.tied ? <span className="badge badge-win">Winner</span> : null}
                        </div>
                        <p className="mt-1 font-semibold">{verdict.winner.name}</p>
                        <p className="mt-1 font-mono text-xl tabular text-accent">
                          {verdict.winner.scoreLabel}
                        </p>
                      </div>
                      <div className="grid place-items-center font-mono text-sm font-semibold text-muted">
                        VS
                      </div>
                      <div className={`fighter ${verdict.tied ? "" : "is-loser"}`}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm text-muted">{verdict.tied ? "Tied" : "Loser"}</p>
                          {!verdict.tied ? <span className="badge badge-lose">Loser</span> : null}
                        </div>
                        <p className="mt-1 font-semibold">{verdict.loser.name}</p>
                        <p className="mt-1 font-mono text-xl tabular text-lose">
                          {verdict.loser.scoreLabel}
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {matchup.winner_summary ? (
                    <p className="mt-3 text-base leading-7 text-text-secondary">{matchup.winner_summary}</p>
                  ) : null}
                  {notes ? <p className="mt-2 text-sm leading-6 text-muted">{notes}</p> : null}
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
                        className="inline-flex min-h-11 items-center text-accent underline-offset-4 hover:underline"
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

      <section className="card p-4 sm:p-5">
        <p className="kicker">Eval-only records</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">Published scores without a verified tok/s</h2>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          These 17 records stay on this comparison view. They are not mixed into the hardware speed table.
        </p>
        <div className="mt-4 grid gap-3">
          {evalModels.map((model) => (
            <article key={model.id} className="rounded-2xl border border-line bg-bg-elevated p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold">{model.model_name}</h3>
                <VariantBadge variant={model.variant_type} />
                <span className="font-mono text-sm tabular text-muted">{model.params_b}B</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-text-secondary">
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
                className="mt-2 inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline"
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
