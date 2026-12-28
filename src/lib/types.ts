export type DeviceCategory =
  | "iPhone"
  | "Android"
  | "MacBook Air"
  | "8GB/16GB Laptop"
  | "Mini PC"
  | "Raspberry Pi";

export const DEVICE_CATEGORIES: DeviceCategory[] = [
  "iPhone",
  "Android",
  "MacBook Air",
  "8GB/16GB Laptop",
  "Mini PC",
  "Raspberry Pi",
];

export const VARIANT_TYPES = [
  "stock",
  "barebones",
  "abliterated",
  "heretic",
  "uncensored",
] as const;

export type VariantType = (typeof VARIANT_TYPES)[number];

export const VARIANT_FILTERS = [
  "All",
  "Stock",
  "Barebones",
  "Abliterated",
  "Heretic",
  "Uncensored",
] as const;

export type VariantFilter = (typeof VARIANT_FILTERS)[number];

export type Entry = {
  id: string;
  model_name: string;
  params_b: number;
  quantization: string;
  device_category: string;
  device_name: string;
  ram_gb: number;
  runtime: string;
  tokens_per_sec: number;
  peak_ram_gb: number | null;
  heat_notes: string | null;
  use_case: string;
  setup_command: string;
  source_url: string;
  source_label: string;
  notes: string | null;
  variant_type: VariantType;
};

export type MatchupRecord = {
  id: string;
  slug: string;
  title: string;
  category: string;
  subtitle: string | null;
  winner_summary: string | null;
  metrics: Record<string, unknown>;
  source_url: string | null;
  created_at?: string;
};

export type EvalModel = {
  id: string;
  model_name: string;
  params_b: number;
  variant_type: VariantType;
  base_model?: string;
  heretic_version?: string;
  refusals?: string;
  original_refusals?: string;
  kl_divergence?: number;
  tokens_per_sec: number | null;
  source_url: string;
  notes?: string;
  evals?: Record<string, number | { abliterated: number; stock: number }>;
};

export type ActiveSponsor = {
  slug: string;
  sponsor_name: string;
  tagline: string | null;
};

export type PublicStats = {
  verified_entries: number;
  pageviews_total: number;
  newsletter_subscribers: number;
};

export type SortKey = "fastest" | "smallest" | "lowest_ram";
