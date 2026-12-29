import { CHART_VERSION } from "@/lib/charts";

/**
 * Homepage hero image.
 *
 * To swap in a real photo of the Mac mini later, replace the file named here
 * and keep width/height in sync with that file. The homepage reads only this
 * config, so no other file needs to change.
 *
 * Current file: public/hero/mac-mini-chart.webp
 * Phone file: public/hero/mac-mini-chart-square.webp
 * Photo drop-in path: public/hero/mac-mini-photo.webp (then point `src` and
 * `mobileSrc` at it, and update width/height to the photo).
 */
export const HERO_IMAGE = {
  src: `/hero/mac-mini-chart.webp?v=${CHART_VERSION}`,
  mobileSrc: `/hero/mac-mini-chart-square.webp?v=${CHART_VERSION}`,
  width: 1600,
  height: 900,
  mobileWidth: 1200,
  mobileHeight: 1200,
  alt: "Mac mini chart: qwen3.5:4b scored 4.75/5 practical at 7.96 tok/s, while faster gemma3:1b scored 2/5 at 26.15 tok/s.",
} as const;
