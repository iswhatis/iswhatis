export const CHART_VERSION = "20261230a";

export const CHARTS = {
  "mac-mini": {
    title: "Speed isn't the same as usefulness",
    alt: "Mac mini chart: qwen3.5:4b scored 4.75/5 practical at 7.96 tok/s, while faster gemma3:1b scored 2/5 at 26.15 tok/s.",
    source: "Andrew's own tests, 28 Dec 2026",
  },
  "gemma-4-e4b": {
    title: "Heretic kept the math score. Obliteratus did not.",
    alt: "Published third-party Gemma 4 E4B results: Heretic answered 91.0% of restricted prompts and scored 87.9% on the GSM8K math quiz, versus stock 30.8% and 87.0%, and Obliteratus 72.0% and 66.0%.",
    source: "DreamFast Abliterlitics, Gemma 4 E4B 23-variant comparison",
  },
  "heretic-refusals": {
    title: "Heretic vs stock Qwen3 4B Instruct",
    alt: "Heretic Qwen3 4B Instruct refused 5 of 100 restricted prompts. The stock model refused 100 of 100.",
    source: "heretic-org model card, Heretic v1.2.0",
  },
  "quick-look-1": {
    title: "Do small models know when to use a calculator?",
    alt: "Quick Look #1 chart: paired bars out of 10. llama3.2:3b rose from 1/10 with no tool to 5/10 with a calculator. qwen3.5:4b fell from 8/10 to 5/10. Gemma models are marked no tool support.",
    source: "Andrew's own test, 30 Dec 2026",
    squareSize: 1080,
  },
} as const;

export type ChartSlug = keyof typeof CHARTS;

export function isChartSlug(value: string): value is ChartSlug {
  return value in CHARTS;
}

export function chartSrc(slug: ChartSlug, square = false): string {
  const name = square ? `${slug}-square` : slug;
  return `/charts/${name}.webp?v=${CHART_VERSION}`;
}
