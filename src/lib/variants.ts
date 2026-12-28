import { VARIANT_TYPES, type VariantFilter, type VariantType } from "@/lib/types";

export function isVariantType(value: string): value is VariantType {
  return (VARIANT_TYPES as readonly string[]).includes(value);
}

export function normalizeVariantType(value: unknown): VariantType {
  if (typeof value === "string" && isVariantType(value)) return value;
  return "stock";
}

export function variantFilterToType(filter: VariantFilter): VariantType | null {
  if (filter === "All") return null;
  return filter.toLowerCase() as VariantType;
}

export function variantLabel(value: VariantType): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
