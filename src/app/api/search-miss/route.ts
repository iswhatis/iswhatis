import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { asTrimmed } from "@/lib/validate";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "search-miss"), 30)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const query = asTrimmed(body.query, 200);
    if (!query) {
      return Response.json({ error: "Query is required" }, { status: 400 });
    }
    const device_category = asTrimmed(body.device_category, 80) || null;
    const runtime = asTrimmed(body.runtime, 80) || null;
    const use_case = asTrimmed(body.use_case, 80) || null;
    const sort = asTrimmed(body.sort, 40) || null;
    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      memoryStore().searches.push({
        id: newId(),
        query,
        device_category,
        runtime,
        use_case,
        sort,
        created_at: new Date().toISOString(),
      });
      return Response.json({ ok: true });
    }
    await pool.query(
      `INSERT INTO zero_result_searches (id, query, device_category, runtime, use_case, sort)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [newId(), query, device_category, runtime, use_case, sort],
    );
    return Response.json({ ok: true });
  } catch (error) {
    await logError("api.search-miss", error);
    return Response.json({ error: "Could not log search" }, { status: 500 });
  }
}
