import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { addResendContact } from "@/lib/resend";
import { asTrimmed, isJunkEmail, isValidEmail } from "@/lib/validate";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "signup"), 10)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const email = asTrimmed(body.email, 254).toLowerCase();
    if (!isValidEmail(email)) {
      return Response.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (isJunkEmail(email)) {
      return Response.json(
        { error: "Please use a real email address." },
        { status: 400 },
      );
    }

    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      const store = memoryStore();
      if (!store.signups.some((row) => row.email === email)) {
        store.signups.push({
          id: newId(),
          email,
          created_at: new Date().toISOString(),
        });
      }
    } else {
      await pool.query(
        `INSERT INTO signups (id, email) VALUES ($1, $2)
         ON CONFLICT (email) DO NOTHING`,
        [newId(), email],
      );
    }

    await addResendContact(email);
    return Response.json({
      ok: true,
      message: "You're on the list. Watch for the Tuesday dispatch.",
    });
  } catch (error) {
    await logError("api.signup", error);
    return Response.json({ error: "Could not save signup." }, { status: 500 });
  }
}
