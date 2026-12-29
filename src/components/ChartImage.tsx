import { getImageProps } from "next/image";
import { CHARTS, chartSrc, type ChartSlug } from "@/lib/charts";

export function ResponsiveChart({
  desktopSrc,
  mobileSrc,
  alt,
  priority = false,
  className = "",
}: {
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const common = { alt, sizes: "(max-width: 767px) 100vw, 1120px", priority };
  const {
    props: { srcSet: mobile },
  } = getImageProps({
    ...common,
    src: mobileSrc,
    width: 1200,
    height: 1200,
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
      <source media="(max-width: 767px)" srcSet={mobile} width={1200} height={1200} />
      <source media="(min-width: 768px)" srcSet={desktop} width={1600} height={900} />
      <img {...rest} alt={alt} width={1600} height={900} />
    </picture>
  );
}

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
      <ResponsiveChart
        desktopSrc={chartSrc(slug)}
        mobileSrc={chartSrc(slug, true)}
        alt={chart.alt}
        priority={priority}
      />
    </figure>
  );
}
