import { CHARTS, isChartSlug } from "@/lib/charts";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  if (!isChartSlug(slug)) {
    return Response.json({ error: "Unknown chart" }, { status: 404 });
  }
  return Response.json({
    slug,
    alt: CHARTS[slug].alt,
    title: CHARTS[slug].title,
    source: CHARTS[slug].source,
  });
}
