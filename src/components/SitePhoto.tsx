import Image from "next/image";
import type { SitePhoto as SitePhotoData } from "@/data/site-photos";

export function SitePhoto({
  photo,
  preload = false,
  sizes,
  quality,
  fetchPriority,
  className = "",
}: {
  photo: SitePhotoData;
  preload?: boolean;
  sizes: string;
  quality?: number;
  fetchPriority?: "high" | "low" | "auto";
  className?: string;
}) {
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      quality={quality}
      preload={preload}
      fetchPriority={preload ? "high" : fetchPriority}
      className={className}
    />
  );
}
