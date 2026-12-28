import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { requireAdmin } from "@/lib/auth";
import { logError } from "@/lib/errors";
import { memoryStore } from "@/lib/memory";

export async function GET(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const recent = [...memoryStore().searches].reverse().slice(0, 50);
      return Response.json({ top: topQueries(recent), recent });
    }
    const [top, recent] = await Promise.all([
      pool.query(
        `SELECT query, COUNT(*)::int AS count
         FROM zero_result_searches
         GROUP BY query
         ORDER BY count DESC, query ASC
         LIMIT 25`,
      ),
      pool.query(
        `SELECT id, query, device_category, runtime, use_case, sort, created_at
         FROM zero_result_searches
         ORDER BY created_at DESC
         LIMIT 50`,
      ),
    ]);
    return Response.json({ top: top.rows, recent: recent.rows });
  } catch (error) {
    await logError("api.admin.searches", error);
    return Response.json({ error: "Could not load searches" }, { status: 500 });
  }
}

function topQueries(rows: Record<string, unknown>[]) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const query = String(row.query ?? "");
    counts.set(query, (counts.get(query) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([query, count]) => ({ query, count }));
}
