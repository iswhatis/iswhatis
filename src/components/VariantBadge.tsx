import { Badge } from "@/components/ui/badge";
import type { VariantType } from "@/lib/types";
import { variantLabel } from "@/lib/variants";

const CLASS: Record<VariantType, string> = {
  stock: "border-line bg-bg-hover text-text-secondary",
  barebones: "border-[#4c4278] bg-violet-dim text-violet",
  abliterated: "border-[#6a5420] bg-warn-dim text-warn",
  heretic: "border-[#1f6a45] bg-accent-dim text-accent",
  uncensored: "border-[#6d3340] bg-lose-dim text-lose",
};

export function VariantBadge({ variant }: { variant: VariantType }) {
  return <Badge className={CLASS[variant]}>{variantLabel(variant)}</Badge>;
}
