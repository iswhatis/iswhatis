import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { lookupSponsorDestination } from "@/lib/data";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { isHttpUrl, slugify } from "@/lib/validate";

export async function GET(
  request: Request,
  context: { params: Promise<{ sponsor: string }> },
) {
  const { sponsor } = await context.params;
  const slug = slugify(sponsor);
  const fallback = new URL("/sponsor", request.url);

  if (!slug) {
    return Response.redirect(fallback, 302);
  }

  try {
    const destination = await lookupSponsorDestination(slug);
    if (!destination || !isHttpUrl(destination)) {
      return Response.redirect(fallback, 302);
    }

    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      memoryStore().sponsorClicks.push({
        sponsor_slug: slug,
        created_at: new Date().toISOString(),
      });
    } else {
      await pool.query(
        `INSERT INTO sponsor_clicks (id, sponsor_slug) VALUES ($1, $2)`,
        [newId(), slug],
      );
    }

    return Response.redirect(destination, 302);
  } catch (error) {
    await logError("go.sponsor", error);
    return Response.redirect(fallback, 302);
  }
}
