import expanded from "../data/expanded-entries.json";
import seedEntries from "../data/seed-entries.json";
import { loadOwnerTestEntries } from "./owner-tests";
import type { Entry, EvalModel, MatchupRecord, VariantType } from "./types";
import { normalizeVariantType } from "./variants";

type SeedRow = Omit<Entry, "variant_type"> & { variant_type?: string };

type ExpandedFile = {
  entries: Array<SeedRow & { variant_type: string }>;
  eval_models: EvalModel[];
  matchups: Array<{
    id: string;
    title: string;
    kind: string;
    winner_note?: string;
    source_url?: string;
    source_label?: string;
    hardware?: string;
    notes?: string;
    counterpart_source_url?: string;
    left?: Record<string, unknown>;
    right?: Record<string, unknown>;
    metrics?: Record<string, unknown>;
  }>;
};

const EXPANDED = expanded as ExpandedFile;

function toEntry(row: SeedRow): Entry {
  return {
    id: row.id,
    model_name: row.model_name,
    params_b: row.params_b,
    quantization: row.quantization,
    device_category: row.device_category,
    device_name: row.device_name,
    ram_gb: row.ram_gb,
    runtime: row.runtime,
    tokens_per_sec: row.tokens_per_sec,
    peak_ram_gb: row.peak_ram_gb,
    heat_notes: row.heat_notes,
    use_case: row.use_case,
    setup_command: row.setup_command,
    source_url: row.source_url,
    source_label: row.source_label,
    notes: row.notes,
    variant_type: normalizeVariantType(row.variant_type),
  };
}

export function loadSeedEntries(): Entry[] {
  const base = (seedEntries as SeedRow[]).map(toEntry);
  const extra = EXPANDED.entries.map(toEntry);
  const owner = loadOwnerTestEntries();
  const seen = new Set(base.map((entry) => entry.id));
  const merged = [...base, ...extra.filter((entry) => !seen.has(entry.id))];
  for (const entry of merged) seen.add(entry.id);
  return [...merged, ...owner.filter((entry) => !seen.has(entry.id))];
}

export function loadEvalModels(): EvalModel[] {
  return EXPANDED.eval_models.map((row) => ({
    ...row,
    variant_type: normalizeVariantType(row.variant_type) as VariantType,
    tokens_per_sec: row.tokens_per_sec ?? null,
  }));
}

export function loadSeedMatchups(): MatchupRecord[] {
  return EXPANDED.matchups.map((row) => ({
    id: row.id,
    slug: row.id,
    title: row.title,
    category: row.kind,
    subtitle: row.hardware ?? row.source_label ?? null,
    winner_summary: row.winner_note ?? null,
    metrics: {
      kind: row.kind,
      left: row.left ?? null,
      right: row.right ?? null,
      metrics: row.metrics ?? null,
      notes: row.notes ?? null,
      source_label: row.source_label ?? null,
      counterpart_source_url: row.counterpart_source_url ?? null,
      hardware: row.hardware ?? null,
    },
    source_url: row.source_url ?? null,
  }));
}
