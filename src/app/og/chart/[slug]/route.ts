import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CHARTS, isChartSlug } from "@/lib/charts";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  if (!isChartSlug(slug)) {
    return new Response("Unknown chart", { status: 404 });
  }
  const url = new URL(request.url);
  const square = url.searchParams.get("size") === "square";
  const file = join(process.cwd(), "public", "charts", `${slug}${square ? "-square" : ""}.png`);
  const body = await readFile(file);
  return new Response(body, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export function chartAlt(slug: string) {
  return isChartSlug(slug) ? CHARTS[slug].alt : null;
}
