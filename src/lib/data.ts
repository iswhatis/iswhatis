import { connection } from "next/server";
import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { logError } from "@/lib/errors";
import { memoryStore } from "@/lib/memory";
import { loadEvalModels, loadSeedEntries, loadSeedMatchups } from "@/lib/seed";
import type { ActiveSponsor, Entry, EvalModel, MatchupRecord, PublicStats } from "@/lib/types";
import { normalizeVariantType } from "@/lib/variants";

function mapEntry(row: Record<string, unknown>): Entry {
  return {
    id: String(row.id),
    model_name: String(row.model_name),
    params_b: Number(row.params_b),
    quantization: String(row.quantization),
    device_category: String(row.device_category),
    device_name: String(row.device_name),
    ram_gb: Number(row.ram_gb),
    runtime: String(row.runtime),
    tokens_per_sec: Number(row.tokens_per_sec),
    peak_ram_gb: row.peak_ram_gb == null ? null : Number(row.peak_ram_gb),
    heat_notes: row.heat_notes == null ? null : String(row.heat_notes),
    use_case: String(row.use_case),
    setup_command: String(row.setup_command),
    source_url: row.source_url == null ? "" : String(row.source_url),
    source_label: String(row.source_label),
    notes: row.notes == null ? null : String(row.notes),
    variant_type: normalizeVariantType(row.variant_type),
  };
}

export function seedFallbackEntries(): Entry[] {
  return loadSeedEntries().map((entry) => ({ ...entry }));
}

export function seedFallbackMatchups(): MatchupRecord[] {
  return loadSeedMatchups().map((matchup) => ({ ...matchup, metrics: { ...matchup.metrics } }));
}

export function seedFallbackEvalModels(): EvalModel[] {
  return loadEvalModels().map((row) => ({ ...row }));
}

export async function getEntries(): Promise<Entry[]> {
  await connection();
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) return seedFallbackEntries();
    const result = await pool.query(
      `SELECT id, model_name, params_b, quantization, device_category, device_name,
              ram_gb, runtime, tokens_per_sec, peak_ram_gb, heat_notes, use_case,
              setup_command, source_url, source_label, notes, variant_type
       FROM entries
       ORDER BY tokens_per_sec DESC`,
    );
    if (result.rows.length === 0) return seedFallbackEntries();
    return result.rows.map((row) => mapEntry(row as Record<string, unknown>));
  } catch (error) {
    await logError("getEntries", error);
    return seedFallbackEntries();
  }
}

export async function getMatchups(): Promise<MatchupRecord[]> {
  await connection();
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) return seedFallbackMatchups();
    const result = await pool.query(
      `SELECT id, slug, title, category, subtitle, winner_summary, metrics, source_url, created_at
       FROM matchups
       ORDER BY created_at ASC, title ASC`,
    );
    if (result.rows.length === 0) return seedFallbackMatchups();
    return result.rows.map((row) => ({
      id: String(row.id),
      slug: String(row.slug),
      title: String(row.title),
      category: String(row.category),
      subtitle: row.subtitle == null ? null : String(row.subtitle),
      winner_summary: row.winner_summary == null ? null : String(row.winner_summary),
      metrics:
        row.metrics && typeof row.metrics === "object"
          ? (row.metrics as Record<string, unknown>)
          : {},
      source_url: row.source_url == null ? null : String(row.source_url),
      created_at: row.created_at == null ? undefined : String(row.created_at),
    }));
  } catch (error) {
    await logError("getMatchups", error);
    return seedFallbackMatchups();
  }
}

export async function getActiveSponsor(): Promise<ActiveSponsor | null> {
  await connection();
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const active = memoryStore().sponsorWeeks.find(
        (row) => row.status === "active" && typeof row.slug === "string",
      );
      if (!active) return null;
      return {
        slug: String(active.slug),
        sponsor_name: String(active.sponsor_name ?? ""),
        tagline: active.tagline == null ? null : String(active.tagline),
      };
    }
    const result = await pool.query(
      `SELECT slug, sponsor_name, tagline
       FROM sponsor_weeks
       WHERE status = 'active' AND slug IS NOT NULL AND sponsor_name IS NOT NULL
       ORDER BY week_start DESC NULLS LAST, updated_at DESC
       LIMIT 1`,
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      slug: String(row.slug),
      sponsor_name: String(row.sponsor_name),
      tagline: row.tagline == null ? null : String(row.tagline),
    };
  } catch (error) {
    await logError("getActiveSponsor", error);
    return null;
  }
}

export async function getPublicStats(): Promise<PublicStats> {
  await connection();
  const fallback: PublicStats = {
    verified_entries: seedFallbackEntries().length,
    pageviews_total: memoryStore().pageviews.length,
    newsletter_subscribers: memoryStore().signups.length,
  };
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) return fallback;
    const [entries, pageviews, signups] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS n FROM entries`),
      pool.query(`SELECT COUNT(*)::int AS n FROM pageviews`),
      pool.query(`SELECT COUNT(*)::int AS n FROM signups`),
    ]);
    return {
      verified_entries: Number(entries.rows[0]?.n ?? fallback.verified_entries),
      pageviews_total: Number(pageviews.rows[0]?.n ?? 0),
      newsletter_subscribers: Number(signups.rows[0]?.n ?? 0),
    };
  } catch (error) {
    await logError("getPublicStats", error);
    return fallback;
  }
}

export async function lookupSponsorDestination(
  slug: string,
): Promise<string | null> {
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const row = memoryStore().sponsorWeeks.find(
        (item) => item.slug === slug && typeof item.target_url === "string",
      );
      return row ? String(row.target_url) : null;
    }
    const result = await pool.query(
      `SELECT target_url FROM sponsor_weeks
       WHERE slug = $1 AND target_url IS NOT NULL
       ORDER BY CASE WHEN status = 'active' THEN 0 ELSE 1 END, updated_at DESC
       LIMIT 1`,
      [slug],
    );
    const url = result.rows[0]?.target_url;
    return typeof url === "string" ? url : null;
  } catch (error) {
    await logError("lookupSponsorDestination", error);
    return null;
  }
}
