import Image from "next/image";
import type { SitePhoto as SitePhotoData } from "@/data/site-photos";

export function SitePhoto({
  photo,
  preload = false,
  sizes,
  className = "",
}: {
  photo: SitePhotoData;
  preload?: boolean;
  sizes: string;
  className?: string;
}) {
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className={className}
    />
  );
}
