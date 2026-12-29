import Link from "next/link";
import { MiniBar } from "@/components/MiniBar";
import { formatNum } from "@/lib/format";
import { verdictForMatchup } from "@/lib/matchup-verdict";
import type { Entry, MatchupRecord } from "@/lib/types";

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
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Verified head-to-heads</h2>
          <p className="lede mt-2">
            I like seeing who beats who: surgical abliteration versus brute force, published
            evals, and same-hardware tok/s. Every number is sourced.
          </p>
        </div>
        <Link href="/matchups" className="btn btn-primary">
          Open all matchups
        </Link>
      </div>

      <div className="grid gap-3">
        {featured.map((matchup) => {
          const verdict = verdictForMatchup(matchup);
          return (
            <article key={matchup.id} className="card p-4 sm:p-5">
              <p className="kicker">{matchup.category.replaceAll("_", " ")}</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight">{verdict.headline}</h3>
              <p className="mt-1 text-sm text-muted">{matchup.title}</p>
              {verdict.winner && verdict.loser ? (
                <div className="verdict mt-4">
                  <div className={`fighter ${verdict.tied ? "" : "is-winner"}`}>
                    <p className="text-sm text-muted">{verdict.tied ? "Tied" : "Winner"}</p>
                    <p className="mt-1 font-semibold">{verdict.winner.name}</p>
                    <p className="mt-1 font-mono text-lg tabular text-accent">{verdict.winner.scoreLabel}</p>
                  </div>
                  <div className="grid place-items-center font-mono text-sm font-semibold text-muted">VS</div>
                  <div className={`fighter ${verdict.tied ? "" : "is-loser"}`}>
                    <p className="text-sm text-muted">{verdict.tied ? "Tied" : "Loser"}</p>
                    <p className="mt-1 font-semibold">{verdict.loser.name}</p>
                    <p className="mt-1 font-mono text-lg tabular text-lose">{verdict.loser.scoreLabel}</p>
                  </div>
                </div>
              ) : null}
              {matchup.winner_summary ? (
                <p className="mt-4 text-sm leading-6 text-text-secondary">{matchup.winner_summary}</p>
              ) : null}
            </article>
          );
        })}
      </div>

      {laptop.length > 0 ? (
        <div className="card p-4 sm:p-5">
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
          <a
            href="https://github.com/mehmettdmr01/local-llm-8gb-m1"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline"
          >
            Source: mehmettdmr01/local-llm-8gb-m1
          </a>
        </div>
      ) : null}
    </section>
  );
}
