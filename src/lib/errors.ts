import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { newId } from "@/lib/memory";

export async function logError(context: string, err: unknown): Promise<void> {
  try {
    const ready = await ensureDatabase();
    if (!ready) return;
    const pool = getPool();
    if (!pool) return;
    const message = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack ?? null : null;
    await pool.query(
      `INSERT INTO errors (id, context, message, stack) VALUES ($1, $2, $3, $4)`,
      [newId(), context.slice(0, 200), message.slice(0, 2000), stack?.slice(0, 8000) ?? null],
    );
  } catch {
    // Silently ignore logging failures, including a missing database.
  }
}
