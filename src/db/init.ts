import seedEntries from "../data/seed-entries.json";
import type { Entry } from "../lib/types";
import { getPool, hasDatabase } from "./pool";
import { SCHEMA_SQL } from "./schema-sql";

const cache = globalThis as unknown as { iswhatisInit?: Promise<void> };

export async function ensureDatabase(): Promise<boolean> {
  if (!hasDatabase()) return false;
  cache.iswhatisInit ??= initDatabase().catch((error: unknown) => {
    cache.iswhatisInit = undefined;
    throw error;
  });
  await cache.iswhatisInit;
  return true;
}

async function initDatabase(): Promise<void> {
  const pool = getPool();
  if (!pool) return;
  for (const statement of SCHEMA_SQL.split(";").map((part) => part.trim()).filter(Boolean)) {
    await pool.query(statement);
  }
  await seedEntriesIntoDb();
}

export async function seedEntriesIntoDb(): Promise<number> {
  const pool = getPool();
  if (!pool) return 0;
  const entries = seedEntries as Entry[];
  let inserted = 0;
  for (const entry of entries) {
    const result = await pool.query(
      `INSERT INTO entries (
        id, model_name, params_b, quantization, device_category, device_name,
        ram_gb, runtime, tokens_per_sec, peak_ram_gb, heat_notes, use_case,
        setup_command, source_url, source_label, notes
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16
      )
      ON CONFLICT (id) DO NOTHING`,
      [
        entry.id,
        entry.model_name,
        entry.params_b,
        entry.quantization,
        entry.device_category,
        entry.device_name,
        entry.ram_gb,
        entry.runtime,
        entry.tokens_per_sec,
        entry.peak_ram_gb,
        entry.heat_notes,
        entry.use_case,
        entry.setup_command,
        entry.source_url,
        entry.source_label,
        entry.notes,
      ],
    );
    inserted += result.rowCount ?? 0;
  }
  return inserted;
}
