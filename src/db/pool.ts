import pg from "pg";

const cache = globalThis as unknown as { iswhatisPool?: pg.Pool };

export function getDatabaseUrl(): string {
  return (
    process.env.POSTGRES_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ""
  );
}

export function hasDatabase(): boolean {
  return getDatabaseUrl() !== "";
}

export function getPool(): pg.Pool | null {
  const connectionString = getDatabaseUrl();
  if (!connectionString) return null;
  if (!cache.iswhatisPool) {
    const local =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");
    cache.iswhatisPool = new pg.Pool({
      connectionString,
      max: 5,
      ssl: local ? undefined : { rejectUnauthorized: false },
    });
  }
  return cache.iswhatisPool;
}
