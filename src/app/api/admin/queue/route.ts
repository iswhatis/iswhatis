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
      const pending = memoryStore().submissions.filter((row) => row.status === "pending");
      return Response.json({ submissions: pending });
    }
    const result = await pool.query(
      `SELECT * FROM submissions WHERE status = 'pending' ORDER BY created_at ASC`,
    );
    return Response.json({ submissions: result.rows });
  } catch (error) {
    await logError("api.admin.queue", error);
    return Response.json({ error: "Could not load queue" }, { status: 500 });
  }
}
