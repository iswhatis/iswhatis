import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { requireAdmin } from "@/lib/auth";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { asTrimmed, slugify } from "@/lib/validate";
import { normalizeVariantType } from "@/lib/variants";

export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const id = asTrimmed(body.id, 80);
    const action = asTrimmed(body.action, 20);
    if (!id || (action !== "approve" && action !== "reject")) {
      return Response.json(
        { error: 'Body must include id and action "approve" or "reject".' },
        { status: 400 },
      );
    }

    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const store = memoryStore();
      const submission = store.submissions.find((row) => row.id === id);
      if (!submission) {
        return Response.json({ error: "Submission not found" }, { status: 404 });
      }
      submission.status = action === "approve" ? "approved" : "rejected";
      submission.reviewed_at = new Date().toISOString();
      return Response.json({ ok: true, status: submission.status });
    }

    const found = await pool.query(`SELECT * FROM submissions WHERE id = $1`, [id]);
    const submission = found.rows[0];
    if (!submission) {
      return Response.json({ error: "Submission not found" }, { status: 404 });
    }
    if (submission.status !== "pending") {
      return Response.json({ error: "Submission already reviewed" }, { status: 409 });
    }

    if (action === "reject") {
      await pool.query(
        `UPDATE submissions SET status = 'rejected', reviewed_at = now() WHERE id = $1`,
        [id],
      );
      return Response.json({ ok: true, status: "rejected" });
    }

    const entryId = `${slugify(String(submission.model_name))}-${slugify(String(submission.device_name))}-${newId().slice(0, 8)}`;
    let sourceLabel = "Community submission";
    try {
      sourceLabel = new URL(String(submission.source_url)).hostname;
    } catch {
      sourceLabel = "Community submission";
    }

    await pool.query("BEGIN");
    try {
      await pool.query(
        `INSERT INTO entries (
          id, model_name, params_b, quantization, device_category, device_name,
          ram_gb, runtime, tokens_per_sec, peak_ram_gb, heat_notes, use_case,
          setup_command, source_url, source_label, notes, variant_type
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
        ON CONFLICT (id) DO NOTHING`,
        [
          entryId,
          submission.model_name,
          submission.params_b,
          submission.quantization,
          submission.device_category,
          submission.device_name,
          submission.ram_gb,
          submission.runtime,
          submission.tokens_per_sec,
          submission.peak_ram_gb,
          submission.heat_notes,
          submission.use_case,
          submission.setup_command,
          submission.source_url,
          sourceLabel,
          submission.submitter_email
            ? `Submitted by ${submission.submitter_email}`
            : "Community submission",
          normalizeVariantType(submission.variant_type),
        ],
      );
      await pool.query(
        `UPDATE submissions SET status = 'approved', reviewed_at = now() WHERE id = $1`,
        [id],
      );
      await pool.query("COMMIT");
    } catch (error) {
      await pool.query("ROLLBACK");
      throw error;
    }

    return Response.json({ ok: true, status: "approved", entry_id: entryId });
  } catch (error) {
    await logError("api.admin.approve", error);
    return Response.json({ error: "Could not review submission" }, { status: 500 });
  }
}
