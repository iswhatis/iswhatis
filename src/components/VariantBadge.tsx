import type { VariantType } from "@/lib/types";
import { variantLabel } from "@/lib/variants";

const CLASS: Record<VariantType, string> = {
  stock: "badge badge-stock",
  barebones: "badge badge-barebones",
  abliterated: "badge badge-abliterated",
  heretic: "badge badge-heretic",
  uncensored: "badge badge-uncensored",
};

export function VariantBadge({ variant }: { variant: VariantType }) {
  return <span className={CLASS[variant]}>{variantLabel(variant)}</span>;
}
