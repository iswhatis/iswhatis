import { getImageProps } from "next/image";
import { CHARTS, chartSrc, type ChartSlug } from "@/lib/charts";

export function ResponsiveChart({
  desktopSrc,
  mobileSrc,
  alt,
  priority = false,
  fetchPriority,
  className = "",
  squareSize = 1200,
}: {
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  priority?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  className?: string;
  squareSize?: number;
}) {
  const eager = priority || fetchPriority === "high";
  const common = {
    alt,
    sizes: "(max-width: 767px) 100vw, 1120px",
    priority,
    fetchPriority,
    loading: eager ? ("eager" as const) : undefined,
  };
  const {
    props: { srcSet: mobile },
  } = getImageProps({
    ...common,
    src: mobileSrc,
    width: squareSize,
    height: squareSize,
  });
  const {
    props: { srcSet: desktop, ...rest },
  } = getImageProps({
    ...common,
    src: desktopSrc,
    width: 1600,
    height: 900,
  });

  return (
    <picture className={`chart-frame ${className}`.trim()}>
      <source media="(max-width: 767px)" srcSet={mobile} width={squareSize} height={squareSize} />
      <source media="(min-width: 768px)" srcSet={desktop} width={1600} height={900} />
      <img {...rest} alt={alt} width={1600} height={900} />
    </picture>
  );
}

export function ChartImage({
  slug,
  priority = false,
  fetchPriority,
}: {
  slug: ChartSlug;
  priority?: boolean;
  fetchPriority?: "high" | "low" | "auto";
}) {
  const chart = CHARTS[slug];
  const squareSize = "squareSize" in chart ? chart.squareSize : 1200;
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-bg-card">
      <ResponsiveChart
        desktopSrc={chartSrc(slug)}
        mobileSrc={chartSrc(slug, true)}
        alt={chart.alt}
        priority={priority}
        fetchPriority={fetchPriority}
        squareSize={squareSize}
      />
    </figure>
  );
}
