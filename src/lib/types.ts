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
