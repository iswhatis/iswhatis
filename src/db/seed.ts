import { ensureDatabase, seedEntriesIntoDb } from "./init";
import { getPool, hasDatabase } from "./pool";

async function main() {
  if (!hasDatabase()) {
    console.error(
      "db:seed requires POSTGRES_URL or DATABASE_URL. Public pages fall back to src/data/seed-entries.json when unset.",
    );
    process.exit(1);
  }
  await ensureDatabase();
  const inserted = await seedEntriesIntoDb();
  const pool = getPool();
  const count = pool
    ? Number((await pool.query("SELECT COUNT(*)::int AS n FROM entries")).rows[0]?.n ?? 0)
    : 0;
  console.log(`Seed complete. Inserted ${inserted} new rows. entries=${count}`);
  await pool?.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
