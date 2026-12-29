import ownerTests from "@/data/owner-tests.json";
import type { Entry, VariantType } from "@/lib/types";
import { normalizeVariantType } from "@/lib/variants";

export const OWNER_TEST_SOURCE_LABEL = "Andrew's own tests";

export type OwnerTestRun = Entry & {
  prompt_tok_s: number;
  load_time_seconds: number;
  disk_size_gb: number;
  quality_score: number;
  practical_score: number;
  combined_quality_score: number;
  comparison_group: string;
  date: string;
  review_status: string;
  owner_verified: boolean;
};

export type OwnerTest = {
  slug: string;
  title: string;
  tested_on: string;
  summary: string;
  hardware: {
    device: string;
    model_identifier: string;
    cpu: string;
    cores: string;
    ram: string;
    processor: string;
  };
  software: {
    os: string;
    runtime: string;
    quantization: string;
  };
  method: {
    summary: string;
    prompt_note: string;
    cache_handling: string;
    quality: string;
    thinking: string;
  };
  writeup: {
    heading: string;
    paragraphs: string[];
  };
  comparison_groups: Array<{
    id: string;
    label: string;
    note: string;
  }>;
  runs: OwnerTestRun[];
};

type OwnerTestsFile = {
  source_label: string;
  owner_verified: boolean;
  tests: OwnerTest[];
};

const FILE = ownerTests as OwnerTestsFile;

export function isOwnerVerifiedSource(sourceLabel: string, sourceUrl = ""): boolean {
  return sourceLabel === OWNER_TEST_SOURCE_LABEL && sourceUrl.trim() === "";
}

export function hasAcceptableSource(sourceUrl: string, sourceLabel: string): boolean {
  if (sourceUrl.startsWith("https://") || sourceUrl.startsWith("http://")) return true;
  return isOwnerVerifiedSource(sourceLabel, sourceUrl);
}

export function loadOwnerTests(): OwnerTest[] {
  return FILE.tests.map((test) => ({
    ...test,
    runs: test.runs.map((run) => ({
      ...run,
      variant_type: normalizeVariantType(run.variant_type) as VariantType,
      source_url: run.source_url ?? "",
      source_label: run.source_label || OWNER_TEST_SOURCE_LABEL,
    })),
  }));
}

export function loadOwnerTest(slug: string): OwnerTest | null {
  return loadOwnerTests().find((test) => test.slug === slug) ?? null;
}

export function loadOwnerTestEntries(): Entry[] {
  return loadOwnerTests().flatMap((test) =>
    test.runs.map((run) => ({
      id: run.id,
      model_name: run.model_name,
      params_b: run.params_b,
      quantization: run.quantization,
      device_category: run.device_category,
      device_name: run.device_name,
      ram_gb: run.ram_gb,
      runtime: run.runtime,
      tokens_per_sec: run.tokens_per_sec,
      peak_ram_gb: run.peak_ram_gb,
      heat_notes: run.heat_notes,
      use_case: run.use_case,
      setup_command: run.setup_command,
      source_url: run.source_url,
      source_label: run.source_label,
      notes: run.notes,
      variant_type: run.variant_type,
    })),
  );
}

export function ownerTestPathForEntry(entryId: string): string | null {
  for (const test of loadOwnerTests()) {
    if (test.runs.some((run) => run.id === entryId)) {
      return `/andrews-tests/${test.slug}`;
    }
  }
  return null;
}
