import { renderOgImage } from "@/lib/og-card";
import { loadQuickLook1 } from "@/lib/quicklook";

export const alt =
  "Quick Look #1: llama3.2:3b went from 1/10 to 5/10 with a calculator; qwen3.5:4b went from 8/10 to 5/10.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function QuickLookOpenGraphImage() {
  const data = loadQuickLook1();
  const rows = data.models.filter((model) => model.tool_support && model.with_tool);
  const featured = rows
    .slice()
    .sort((a, b) => (b.with_tool?.total ?? 0) - (a.with_tool?.total ?? 0))
    .slice(0, 5);
  return renderOgImage({
    eyebrow: "Andrew's own tests",
    title: "Do small LLMs know when to use a calculator?",
    stat: "5/10",
    label: "llama3.2:3b with calculator · was 1/10",
    bars: featured.map((model) => ({
      label: model.id,
      value: `${model.with_tool?.total ?? 0}/10`,
      width: ((model.with_tool?.total ?? 0) / 10) * 100,
      tone: model.id === "llama3.2:3b" || model.id === "qwen3:1.7b" ? "win" : "mid",
      speedWidth: (model.no_tool.total / 10) * 100,
      speedValue: `${model.no_tool.total}/10 no tool`,
    })),
    legend: "No tool, then with calculator /10",
  });
}
