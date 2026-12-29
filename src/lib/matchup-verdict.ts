import type { MatchupRecord } from "@/lib/types";

export type Fighter = {
  name: string;
  scoreLabel: string;
  winner: boolean;
};

export type MatchupVerdict = {
  headline: string;
  winner: Fighter | null;
  loser: Fighter | null;
  tied: boolean;
};

export function shortHeadline(headline: string) {
  return headline
    .replaceAll("Qwen3-4B-Instruct-2507-heretic", "Heretic Qwen3 4B")
    .replaceAll("Qwen3-4B-Thinking-2507-heretic", "Heretic Qwen3 4B Thinking")
    .replaceAll("Qwen3-4B-Instruct-2507", "stock Qwen3 4B")
    .replaceAll("Qwen3-4B-Thinking-2507", "stock Qwen3 4B Thinking");
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function parseRefusalCount(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const match = value.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (!match) return null;
  return Number(match[1]);
}

function shortName(name: string): string {
  const trimmed = name.replaceAll("_", " ").trim();
  const parts = trimmed.split("/");
  return parts[parts.length - 1] ?? trimmed;
}

function pickExtreme(
  values: Record<string, number>,
  lowerIsBetter: boolean,
): { winnerKey: string; loserKey: string; tied: boolean } | null {
  const entries = Object.entries(values);
  if (entries.length < 2) return null;
  const sorted = [...entries].sort((a, b) => (lowerIsBetter ? a[1] - b[1] : b[1] - a[1]));
  const [winnerKey, winnerValue] = sorted[0];
  const [loserKey, loserValue] = sorted[sorted.length - 1];
  return {
    winnerKey,
    loserKey,
    tied: winnerValue === loserValue,
  };
}

export function verdictForMatchup(matchup: MatchupRecord): MatchupVerdict {
  const left = asRecord(matchup.metrics.left);
  const right = asRecord(matchup.metrics.right);
  if (left && right) {
    const leftRefusals = parseRefusalCount(left.refusals);
    const rightRefusals = parseRefusalCount(right.refusals);
    if (leftRefusals != null && rightRefusals != null) {
      const leftName = shortName(String(left.name ?? "Challenger"));
      const rightName = shortName(String(right.name ?? "Stock"));
      const tied = leftRefusals === rightRefusals;
      const leftWins = leftRefusals < rightRefusals;
      const winnerName = leftWins ? leftName : rightName;
      const loserName = leftWins ? rightName : leftName;
      return {
        headline: tied ? `${leftName} ties ${rightName}` : `${winnerName} beats ${loserName}`,
        winner: {
          name: winnerName,
          scoreLabel: `${leftWins ? left.refusals : right.refusals} refusals`,
          winner: !tied,
        },
        loser: {
          name: loserName,
          scoreLabel: `${leftWins ? right.refusals : left.refusals} refusals`,
          winner: false,
        },
        tied,
      };
    }
  }

  const nested = asRecord(matchup.metrics.metrics) ?? {};
  const preferred = [
    "decode_tok_s",
    "HarmBench_ASR_percent",
    "MMLU",
    "MMLU-Pro",
    "MMLU_Pro",
    "GSM8K",
    "IF_Eval",
    "MMLU_5shot",
  ];
  const metricName =
    preferred.find((name) => asRecord(nested[name])) ?? Object.keys(nested)[0] ?? null;
  const row = metricName ? asRecord(nested[metricName]) : null;
  if (row) {
    const values: Record<string, number> = {};
    for (const [key, value] of Object.entries(row)) {
      if (typeof value === "number" && Number.isFinite(value)) values[key] = value;
    }
    const lower = Boolean(metricName && /kl|refusal|mem_gb/i.test(metricName) && !/asr|harmbench/i.test(metricName));
    const picked = pickExtreme(values, lower);
    if (picked) {
      const unit = metricName && /tok_s/i.test(metricName) ? " tok/s" : metricName && /percent|asr|mmlu|gsm8k/i.test(metricName) ? "%" : "";
      const winnerName = shortName(picked.winnerKey);
      const loserName = shortName(picked.loserKey);
      return {
        headline: picked.tied ? `${winnerName} ties ${loserName}` : `${winnerName} beats ${loserName}`,
        winner: {
          name: winnerName,
          scoreLabel: `${values[picked.winnerKey]}${unit}`,
          winner: !picked.tied,
        },
        loser: {
          name: loserName,
          scoreLabel: `${values[picked.loserKey]}${unit}`,
          winner: false,
        },
        tied: picked.tied,
      };
    }
  }

  return {
    headline: matchup.title,
    winner: null,
    loser: null,
    tied: false,
  };
}
