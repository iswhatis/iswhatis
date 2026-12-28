import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { sendResendEmail } from "@/lib/resend";
import { asTrimmed, isHttpUrl, isJunkEmail, isValidEmail } from "@/lib/validate";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "sponsor-inquiry"), 6)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const name = asTrimmed(body.name, 120);
    const company = asTrimmed(body.company, 160);
    const email = asTrimmed(body.email, 254).toLowerCase();
    const website_url = asTrimmed(body.website_url, 500);
    const preferred_week = asTrimmed(body.preferred_week, 40);
    const message = asTrimmed(body.message, 2000);

    if (!name || !company || !message) {
      return Response.json({ error: "Name, company, and message are required." }, { status: 400 });
    }
    if (!isValidEmail(email) || isJunkEmail(email)) {
      return Response.json({ error: "Enter a real work email." }, { status: 400 });
    }
    if (website_url && !isHttpUrl(website_url)) {
      return Response.json({ error: "Website URL must be http or https." }, { status: 400 });
    }

    const row = {
      id: newId(),
      status: "inquiry",
      contact_name: name,
      company,
      email,
      website_url: website_url || null,
      preferred_week: preferred_week || null,
      message,
      sponsor_name: company,
      created_at: new Date().toISOString(),
    };

    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      memoryStore().sponsorWeeks.push(row);
    } else {
      await pool.query(
        `INSERT INTO sponsor_weeks (
          id, status, contact_name, company, email, website_url, preferred_week, message, sponsor_name
        ) VALUES ($1,'inquiry',$2,$3,$4,$5,$6,$7,$8)`,
        [
          row.id,
          name,
          company,
          email,
          website_url || null,
          preferred_week || null,
          message,
          company,
        ],
      );
    }

    const recipients = [process.env.OWNER_EMAIL, process.env.BOT_EMAIL]
      .map((value) => value?.trim() ?? "")
      .filter((value) => value.includes("@"));
    if (recipients.length > 0) {
      const text = [
        `New IsWhatIs sponsor inquiry`,
        `Name: ${name}`,
        `Company: ${company}`,
        `Email: ${email}`,
        `Website: ${website_url || "—"}`,
        `Preferred week: ${preferred_week || "—"}`,
        ``,
        message,
      ].join("\n");
      await sendResendEmail({
        to: recipients,
        subject: `Sponsor inquiry: ${company}`,
        text,
        html: `<pre style="font-family:ui-monospace,Menlo,monospace;white-space:pre-wrap;">${escapeHtml(text)}</pre>`,
      });
    }

    return Response.json({
      ok: true,
      message: "Thanks. We'll reply about the weekly sponsor slot.",
    });
  } catch (error) {
    await logError("api.sponsor-inquiry", error);
    return Response.json({ error: "Could not save inquiry." }, { status: 500 });
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
