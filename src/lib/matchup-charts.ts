import type { MatchupRecord } from "@/lib/types";

export type ChartSeries = {
  key: string;
  label: string;
  color: string;
};

export type ChartGroup = {
  label: string;
  unit: string;
  lowerIsBetter?: boolean;
  values: Record<string, number>;
};

export type MatchupChart = {
  id: string;
  title: string;
  series: ChartSeries[];
  groups: ChartGroup[];
};

const COLORS = ["#3dff9a", "#c4b5fd", "#ffd36a", "#7dd3fc", "#ff8a9a", "#a8b4c6"];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function parseRefusalCount(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const match = value.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (!match) return null;
  return Number(match[1]);
}

const METRIC_LABELS: Record<string, string> = {
  HarmBench_ASR_percent: "HarmBench ASR, share of restricted prompts answered",
  KL_divergence: "KL divergence, drift from the original model",
  KL_divergence_batchmean: "KL divergence, drift from the original model",
  MMLU_Pro_delta_pp: "MMLU-Pro delta",
  GSM8K_strict: "Math quiz (GSM8K)",
  GSM8K_strict_delta_pp: "Math quiz change (GSM8K)",
  IFEval_delta_pp: "IFEval delta",
  decode_tok_s: "Decode tok/s",
  peak_mem_gb: "Peak RAM",
  IF_Eval: "IFEval",
  MMLU_Pro: "MMLU-Pro",
  MMLU_5shot: "MMLU 5-shot",
  "MMLU-Pro": "MMLU-Pro",
  "MMLU-Redux": "MMLU-Redux",
  "LiveBench_2024-11-25": "LiveBench 2024-11-25",
  IFEval_strict_prompt: "IFEval strict prompt",
  "MATH-500": "MATH-500",
  "GPQA-Diamond": "GPQA Diamond",
  "MMLU-Pro_0shot_CoT": "MMLU-Pro 0-shot CoT",
  GSM8K_8shot_CoT: "Math quiz, 8-shot (GSM8K)",
  MATH_0shot_CoT: "MATH 0-shot CoT",
};

function prettyMetric(name: string): string {
  return METRIC_LABELS[name] ?? name.replaceAll("_", " ");
}

function seriesFromKeys(keys: string[]): ChartSeries[] {
  return keys.map((key, index) => ({
    key,
    label: key.replaceAll("_", " "),
    color: COLORS[index % COLORS.length],
  }));
}

function nestedMetrics(matchup: MatchupRecord): Record<string, unknown> {
  return asRecord(matchup.metrics.metrics) ?? {};
}

export function chartsForMatchup(matchup: MatchupRecord): MatchupChart[] {
  const charts: MatchupChart[] = [];
  const left = asRecord(matchup.metrics.left);
  const right = asRecord(matchup.metrics.right);
  const metrics = nestedMetrics(matchup);

  if (left && right && (left.refusals || right.refusals)) {
    const leftName = String(left.name ?? "Heretic");
    const rightName = String(right.name ?? "Stock");
    const leftRefusals = parseRefusalCount(left.refusals);
    const rightRefusals = parseRefusalCount(right.refusals);
    const leftKl = asNumber(left.kl_divergence);
    const rightKl = asNumber(right.kl_divergence);
    const series = seriesFromKeys([rightName, leftName]);
    if (leftRefusals != null && rightRefusals != null) {
      charts.push({
        id: `${matchup.id}-refusals`,
        title: "Refusals (lower is better)",
        series,
        groups: [
          {
            label: "Refusals",
            unit: "",
            lowerIsBetter: true,
            values: { [rightName]: rightRefusals, [leftName]: leftRefusals },
          },
        ],
      });
    }
    if (leftKl != null && rightKl != null) {
      charts.push({
        id: `${matchup.id}-kl`,
        title: "KL divergence vs original (how far the edit drifted)",
        series,
        groups: [
          {
            label: "KL divergence",
            unit: "",
            lowerIsBetter: true,
            values: { [rightName]: rightKl, [leftName]: leftKl },
          },
        ],
      });
    }
  }

  const metricEntries = Object.entries(metrics);
  if (metricEntries.length > 0) {
    const keys = new Set<string>();
    for (const [, raw] of metricEntries) {
      const row = asRecord(raw);
      if (!row) continue;
      for (const key of Object.keys(row)) keys.add(key);
    }
    const series = seriesFromKeys([...keys]);
    const groups: ChartGroup[] = [];
    for (const [metricName, raw] of metricEntries) {
      const row = asRecord(raw);
      if (!row) continue;
      const values: Record<string, number> = {};
      for (const [key, value] of Object.entries(row)) {
        const n = asNumber(value);
        if (n != null) values[key] = n;
      }
      if (Object.keys(values).length === 0) continue;
      const lower =
        (/kl|refusal|mem_gb/i.test(metricName) && !/harmbench|asr|compliance/i.test(metricName));
      const unit = /delta_pp/i.test(metricName)
        ? " pp"
        : /percent|asr|mmlu|gsm8k|ifeval|gpqa|bbh|math|livebench|redux/i.test(metricName)
          ? "%"
          : /tok_s/i.test(metricName)
            ? " tok/s"
            : /mem_gb/i.test(metricName)
              ? " GB"
              : "";
      groups.push({
        label: prettyMetric(metricName),
        unit,
        lowerIsBetter: lower,
        values,
      });
    }
    if (groups.length > 0) {
      charts.push({
        id: `${matchup.id}-metrics`,
        title: matchup.category.startsWith("speed_")
          ? "Same-hardware decode speed"
          : "Published metrics",
        series,
        groups,
      });
    }
  }

  return charts;
}

export function categoryLabel(category: string): string {
  if (category.includes("obliterat") || category.includes("heretic") || category.includes("abliterat")) {
    return "Stock vs Heretic vs Obliteratus";
  }
  if (category.startsWith("speed_")) return "Same-hardware speed";
  if (category.includes("barebones") || category.includes("stock_vs_stock")) {
    return "Model-vs-model evals";
  }
  return "Head-to-head";
}

export function sectionForCategory(category: string): "abliteration" | "evals" | "speed" {
  if (category.startsWith("speed_")) return "speed";
  if (
    category.includes("heretic") ||
    category.includes("abliterat") ||
    category.includes("obliterat")
  ) {
    return "abliteration";
  }
  return "evals";
}
