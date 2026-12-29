import Image from "next/image";
import { CHARTS, chartSrc, type ChartSlug } from "@/lib/charts";

export function ChartImage({
  slug,
  priority = false,
}: {
  slug: ChartSlug;
  priority?: boolean;
}) {
  const chart = CHARTS[slug];
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-bg-card">
      <Image
        src={chartSrc(slug, true)}
        width={1200}
        height={1200}
        alt={chart.alt}
        className="h-auto w-full md:hidden"
        priority={priority}
      />
      <Image
        src={chartSrc(slug)}
        width={1600}
        height={900}
        alt={chart.alt}
        className="hidden h-auto w-full md:block"
        priority={priority}
      />
    </figure>
  );
}
