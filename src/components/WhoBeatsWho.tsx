import Link from "next/link";
import { MiniBar } from "@/components/MiniBar";
import { SourceLink } from "@/components/SourceLink";
import { WinnerBadge } from "@/components/WinnerBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatNum } from "@/lib/format";
import { shortHeadline, verdictForMatchup } from "@/lib/matchup-verdict";
import type { Entry, MatchupRecord } from "@/lib/types";

function scoreLabel(label: string) {
  if (/^\d+(\.\d+)?%$/.test(label)) return `${label} HarmBench ASR`;
  if (/^\d+(\.\d+)?\/\d+$/.test(label)) return `${label} refusals`;
  return label;
}

export function WhoBeatsWho({
  matchups,
  entries,
}: {
  matchups: MatchupRecord[];
  entries: Entry[];
}) {
  const featured = matchups.slice(0, 3);
  const laptop = entries
    .filter((entry) => entry.device_name === "MacBook Air M1 (8GB, 2020)")
    .sort((a, b) => b.tokens_per_sec - a.tokens_per_sec);
  const max = laptop[0]?.tokens_per_sec ?? 1;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Who Beats Who</p>
          <h2 className="mt-2 section-title">Verified head-to-heads</h2>
          <p className="lede mt-2">
            I like seeing who beats who: surgical abliteration versus brute force, published
            evals, and same-hardware tok/s. Every number is sourced.
          </p>
        </div>
        <Button asChild>
          <Link href="/matchups">Open all matchups</Link>
        </Button>
      </div>

      <div className="grid gap-3">
        {featured.map((matchup) => {
          const verdict = verdictForMatchup(matchup);
          return (
            <Card key={matchup.id} className="gap-2 py-5">
              <div className="px-5">
              <p className="kicker">{matchup.category.replaceAll("_", " ")}</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight">{shortHeadline(verdict.headline)}</h3>
              <p className="mt-1 text-base text-muted">{matchup.title}</p>
              {verdict.winner && verdict.loser ? (
                <div className="verdict mt-4">
                  <div className={`fighter ${verdict.tied ? "" : "is-winner"}`}>
                    {verdict.tied ? <p className="text-sm text-muted">Tied</p> : <WinnerBadge />}
                    <p className="mt-1 font-semibold">{verdict.winner.name}</p>
                    <p className="mt-1 font-mono text-lg tabular text-accent">{scoreLabel(verdict.winner.scoreLabel)}</p>
                  </div>
                  <div className="grid place-items-center font-mono text-sm font-semibold text-muted">VS</div>
                  <div className={`fighter ${verdict.tied ? "" : "is-loser"}`}>
                    {verdict.tied ? <p className="text-sm text-muted">Tied</p> : <Badge className="border-[#6d3340] bg-lose-dim text-lose">Lower score</Badge>}
                    <p className="mt-1 font-semibold">{verdict.loser.name}</p>
                    <p className="mt-1 font-mono text-lg tabular text-lose">{scoreLabel(verdict.loser.scoreLabel)}</p>
                  </div>
                </div>
              ) : null}
              {matchup.winner_summary ? (
                <p className="mt-4 text-base leading-7 text-text-secondary">{matchup.winner_summary}</p>
              ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      {laptop.length > 0 ? (
        <Card className="gap-3 py-5">
          <div className="px-5">
          <h3 className="text-lg font-semibold tracking-tight">MacBook Air M1 8GB decode speed</h3>
          <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted">
            Same device, Ollama, verified seed runs
          </p>
          <div className="mt-4 space-y-3">
            {laptop.map((entry, index) => (
              <div key={entry.id}>
                <div className="mb-1 flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                  <span>{entry.model_name}</span>
                  <span className="font-mono tabular text-accent">
                    {formatNum(entry.tokens_per_sec)} tok/s
                    {entry.peak_ram_gb != null ? ` · ${formatNum(entry.peak_ram_gb)} GB peak` : ""}
                  </span>
                </div>
                <MiniBar value={entry.tokens_per_sec} max={max} tone={index === 0 ? "win" : "runner"} />
              </div>
            ))}
          </div>
          <SourceLink href="https://github.com/mehmettdmr01/local-llm-8gb-m1">
            Source: mehmettdmr01/local-llm-8gb-m1
          </SourceLink>
          </div>
        </Card>
      ) : null}
    </section>
  );
}
