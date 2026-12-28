import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { requireAdmin } from "@/lib/auth";
import { seedFallbackEntries } from "@/lib/data";
import { logError } from "@/lib/errors";
import { memoryStore } from "@/lib/memory";

export async function GET(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const store = memoryStore();
      return Response.json({
        entries: seedFallbackEntries().length,
        pending_submissions: store.submissions.filter((row) => row.status === "pending").length,
        signups: store.signups.length,
        pageviews_total: store.pageviews.length,
        pageviews_7d: store.pageviews.length,
        pageviews_30d: store.pageviews.length,
        top_paths: topPaths(store.pageviews.map((row) => row.path)),
        active_sponsors: store.sponsorWeeks.filter((row) => row.status === "active").length,
        sponsor_clicks_total: store.sponsorClicks.length,
        recent_errors: [],
      });
    }

    const [
      entries,
      pending,
      signups,
      pageviewsTotal,
      pageviews7d,
      pageviews30d,
      topPathsResult,
      activeSponsors,
      clicks,
      errors,
    ] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS n FROM entries`),
      pool.query(`SELECT COUNT(*)::int AS n FROM submissions WHERE status = 'pending'`),
      pool.query(`SELECT COUNT(*)::int AS n FROM signups`),
      pool.query(`SELECT COUNT(*)::int AS n FROM pageviews`),
      pool.query(`SELECT COUNT(*)::int AS n FROM pageviews WHERE created_at >= now() - interval '7 days'`),
      pool.query(`SELECT COUNT(*)::int AS n FROM pageviews WHERE created_at >= now() - interval '30 days'`),
      pool.query(
        `SELECT path, COUNT(*)::int AS views FROM pageviews
         GROUP BY path ORDER BY views DESC LIMIT 10`,
      ),
      pool.query(`SELECT COUNT(*)::int AS n FROM sponsor_weeks WHERE status = 'active'`),
      pool.query(`SELECT COUNT(*)::int AS n FROM sponsor_clicks`),
      pool.query(
        `SELECT id, context, message, created_at FROM errors
         ORDER BY created_at DESC LIMIT 20`,
      ),
    ]);

    return Response.json({
      entries: Number(entries.rows[0]?.n ?? 0),
      pending_submissions: Number(pending.rows[0]?.n ?? 0),
      signups: Number(signups.rows[0]?.n ?? 0),
      pageviews_total: Number(pageviewsTotal.rows[0]?.n ?? 0),
      pageviews_7d: Number(pageviews7d.rows[0]?.n ?? 0),
      pageviews_30d: Number(pageviews30d.rows[0]?.n ?? 0),
      top_paths: topPathsResult.rows,
      active_sponsors: Number(activeSponsors.rows[0]?.n ?? 0),
      sponsor_clicks_total: Number(clicks.rows[0]?.n ?? 0),
      recent_errors: errors.rows,
    });
  } catch (error) {
    await logError("api.admin.stats", error);
    return Response.json({ error: "Could not load stats" }, { status: 500 });
  }
}

function topPaths(paths: string[]) {
  const counts = new Map<string, number>();
  for (const path of paths) counts.set(path, (counts.get(path) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([path, views]) => ({ path, views }));
}
