import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { asTrimmed, uaCategory } from "@/lib/validate";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "pageview"), 60)) {
    return Response.json({ ok: true });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    let path = asTrimmed(body.path, 300) || "/";
    if (!path.startsWith("/")) path = `/${path}`;
    if (path.startsWith("/api/") || path.startsWith("/go/")) {
      return Response.json({ ok: true });
    }
    const referrer = asTrimmed(body.referrer, 500) || null;
    const ua =
      asTrimmed(body.ua_category, 40) ||
      uaCategory(request.headers.get("user-agent") ?? "");

    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      memoryStore().pageviews.push({ path, created_at: new Date().toISOString() });
      return Response.json({ ok: true });
    }
    await pool.query(
      `INSERT INTO pageviews (id, path, referrer, ua_category) VALUES ($1,$2,$3,$4)`,
      [newId(), path, referrer, ua],
    );
    return Response.json({ ok: true });
  } catch (error) {
    await logError("api.pageview", error);
    return Response.json({ ok: true });
  }
}
