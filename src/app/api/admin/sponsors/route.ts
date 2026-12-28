import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { requireAdmin } from "@/lib/auth";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { asTrimmed, isHttpUrl, slugify } from "@/lib/validate";

export async function GET(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const store = memoryStore();
      const sponsors = store.sponsorWeeks.map((row) => ({
        ...row,
        clicks: store.sponsorClicks.filter((click) => click.sponsor_slug === row.slug).length,
      }));
      return Response.json({ sponsors });
    }
    const result = await pool.query(
      `SELECT sw.*,
              COALESCE(c.clicks, 0)::int AS clicks
       FROM sponsor_weeks sw
       LEFT JOIN (
         SELECT sponsor_slug, COUNT(*)::int AS clicks
         FROM sponsor_clicks
         GROUP BY sponsor_slug
       ) c ON c.sponsor_slug = sw.slug
       ORDER BY sw.created_at DESC`,
    );
    return Response.json({ sponsors: result.rows });
  } catch (error) {
    await logError("api.admin.sponsors.get", error);
    return Response.json({ error: "Could not load sponsors" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const slug = slugify(asTrimmed(body.slug, 80));
    const sponsor_name = asTrimmed(body.sponsor_name, 160);
    const tagline = asTrimmed(body.tagline, 240) || null;
    const target_url = asTrimmed(body.target_url, 500);
    const week_start = asTrimmed(body.week_start, 20) || null;
    const status = asTrimmed(body.status, 40) || "active";
    const id = asTrimmed(body.id, 80);

    if (!slug || !sponsor_name || !target_url) {
      return Response.json(
        { error: "slug, sponsor_name, and target_url are required." },
        { status: 400 },
      );
    }
    if (!isHttpUrl(target_url)) {
      return Response.json({ error: "target_url must be http or https." }, { status: 400 });
    }
    if (!["inquiry", "active", "scheduled", "completed", "rejected"].includes(status)) {
      return Response.json({ error: "Invalid status." }, { status: 400 });
    }

    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const store = memoryStore();
      const existing = store.sponsorWeeks.find(
        (row) => row.id === id || row.slug === slug,
      );
      if (existing) {
        Object.assign(existing, {
          slug,
          sponsor_name,
          tagline,
          target_url,
          week_start,
          status,
          updated_at: new Date().toISOString(),
        });
        return Response.json({ ok: true, sponsor: existing });
      }
      const created = {
        id: newId(),
        slug,
        sponsor_name,
        tagline,
        target_url,
        week_start,
        status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      store.sponsorWeeks.push(created);
      return Response.json({ ok: true, sponsor: created });
    }

    if (status === "active") {
      await pool.query(
        `UPDATE sponsor_weeks SET status = 'completed', updated_at = now()
         WHERE status = 'active' AND slug IS DISTINCT FROM $1`,
        [slug],
      );
    }

    const existing = await pool.query(
      `SELECT id FROM sponsor_weeks WHERE ($1 <> '' AND id = $1) OR slug = $2 LIMIT 1`,
      [id, slug],
    );
    if (existing.rows[0]) {
      const updated = await pool.query(
        `UPDATE sponsor_weeks
         SET slug = $2, sponsor_name = $3, tagline = $4, target_url = $5,
             week_start = $6, status = $7, updated_at = now()
         WHERE id = $1
         RETURNING *`,
        [existing.rows[0].id, slug, sponsor_name, tagline, target_url, week_start, status],
      );
      return Response.json({ ok: true, sponsor: updated.rows[0] });
    }

    const inserted = await pool.query(
      `INSERT INTO sponsor_weeks (
        id, slug, sponsor_name, tagline, target_url, week_start, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *`,
      [newId(), slug, sponsor_name, tagline, target_url, week_start, status],
    );
    return Response.json({ ok: true, sponsor: inserted.rows[0] });
  } catch (error) {
    await logError("api.admin.sponsors.post", error);
    return Response.json({ error: "Could not save sponsor week" }, { status: 500 });
  }
}
