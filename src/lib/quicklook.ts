import quicklook from "@/data/quicklook-1.json";

export type QuickLookArmScore = {
  calculator: number;
  calculator_n: number;
  theory: number;
  theory_n: number;
  total: number;
  n: number;
  truncations: number;
  tool_calls: number;
  theory_prompts_with_tool: number;
  avg_seconds: number;
};

export type QuickLookModel = {
  id: string;
  family: string;
  size: string;
  tool_support: boolean;
  no_tool: QuickLookArmScore;
  with_tool: QuickLookArmScore | null;
};

export type QuickLookProblem = {
  id: number;
  question_id: number;
  wording: string;
  category: string;
  question: string;
  answer: string;
};

export type QuickLookData = {
  slug: string;
  title: string;
  subtitle: string;
  tested_on: string;
  started_label: string;
  finished_label: string;
  runtime_label: string;
  hardware: string;
  settings: {
    temperature: number;
    seed: number;
    num_ctx: number;
    num_predict: number;
    num_thread: number;
    thinking: string;
    tool_description: string;
    system_prompt: string;
    tool_round_limit: number;
  };
  scoring: string;
  problems: QuickLookProblem[];
  families: Array<{ name: string; models: string[] }>;
  models: QuickLookModel[];
  observations: {
    runs: number;
    truncations: number;
    tool_round_limit_hits: Array<{ model: string; arm: string; prompt: string }>;
    prefix_misses_claimed_examples: Array<{ model: string; arm: string; prompt: string }>;
    phi_tool_calls: number;
    cpu_monitor: {
      samples: number;
      min: number;
      max: number;
      avg: number;
      below_100: number;
    };
  };
  examples: {
    good: {
      model: string;
      arm: string;
      prompt: string;
      tool: string;
      tool_result: string;
      quote: string;
    };
    failure: {
      model: string;
      arm: string;
      prompt: string;
      first_tool: string;
      first_result: string;
      later_result: string;
      quote: string;
    };
  };
  csv_path: string;
};

export const QUICK_LOOK_1 = quicklook as QuickLookData;

export function loadQuickLook1(): QuickLookData {
  return QUICK_LOOK_1;
}

export function scoreLabel(score: QuickLookArmScore | null, key: "calculator" | "theory" | "total"): string {
  if (!score) return "n/a";
  const n = key === "calculator" ? score.calculator_n : key === "theory" ? score.theory_n : score.n;
  return `${score[key]}/${n}`;
}
