import { ensureDatabase } from "@/db/init";
import { getPool } from "@/db/pool";
import { logError } from "@/lib/errors";
import { memoryStore, newId } from "@/lib/memory";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  asNumber,
  asTrimmed,
  isAllowedVariantType,
  isDeviceCategory,
  isHttpUrl,
  isJunkEmail,
  isValidEmail,
} from "@/lib/validate";
import { normalizeVariantType } from "@/lib/variants";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "submissions"), 8)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const model_name = asTrimmed(body.model_name, 120);
    const params_b = asNumber(body.params_b);
    const quantization = asTrimmed(body.quantization, 80);
    const device_category = asTrimmed(body.device_category, 40);
    const device_name = asTrimmed(body.device_name, 160);
    const ram_gb = asNumber(body.ram_gb);
    const runtime = asTrimmed(body.runtime, 80);
    const tokens_per_sec = asNumber(body.tokens_per_sec);
    const peak_ram_gb = body.peak_ram_gb == null || body.peak_ram_gb === ""
      ? null
      : asNumber(body.peak_ram_gb);
    const heat_notes = asTrimmed(body.heat_notes, 500) || null;
    const use_case = asTrimmed(body.use_case, 80);
    const setup_command = asTrimmed(body.setup_command, 1000);
    const source_url = asTrimmed(body.source_url, 500);
    const submitter_email = asTrimmed(body.submitter_email, 254).toLowerCase() || null;
    const variant_type = normalizeVariantType(asTrimmed(body.variant_type, 40) || "stock");

    if (!model_name || !quantization || !device_name || !runtime || !use_case || !setup_command) {
      return Response.json({ error: "Fill in every required field." }, { status: 400 });
    }
    if (params_b == null || params_b <= 0 || params_b >= 10) {
      return Response.json({ error: "params_b must be greater than 0 and under 10." }, { status: 400 });
    }
    if (!isDeviceCategory(device_category)) {
      return Response.json({ error: "Choose a valid device category." }, { status: 400 });
    }
    if (body.variant_type != null && body.variant_type !== "" && !isAllowedVariantType(String(body.variant_type))) {
      return Response.json({ error: "Choose a valid variant type." }, { status: 400 });
    }
    if (ram_gb == null || ram_gb <= 0 || ram_gb > 512) {
      return Response.json({ error: "Enter device RAM in GB." }, { status: 400 });
    }
    if (tokens_per_sec == null || tokens_per_sec <= 0 || tokens_per_sec > 10000) {
      return Response.json({ error: "Enter a measured tokens/sec value." }, { status: 400 });
    }
    if (peak_ram_gb != null && (peak_ram_gb <= 0 || peak_ram_gb > 512)) {
      return Response.json({ error: "Peak RAM must be a positive number." }, { status: 400 });
    }
    if (!isHttpUrl(source_url)) {
      return Response.json({ error: "Source URL must be http or https." }, { status: 400 });
    }
    if (submitter_email && (!isValidEmail(submitter_email) || isJunkEmail(submitter_email))) {
      return Response.json({ error: "Submitter email looks invalid." }, { status: 400 });
    }

    const row = {
      id: newId(),
      model_name,
      params_b,
      quantization,
      device_category,
      device_name,
      ram_gb,
      runtime,
      tokens_per_sec,
      peak_ram_gb,
      heat_notes,
      use_case,
      setup_command,
      source_url,
      submitter_email,
      variant_type,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    const ready = await ensureDatabase();
    const pool = getPool();
    if (!ready || !pool) {
      memoryStore().submissions.push(row);
    } else {
      await pool.query(
        `INSERT INTO submissions (
          id, model_name, params_b, quantization, device_category, device_name,
          ram_gb, runtime, tokens_per_sec, peak_ram_gb, heat_notes, use_case,
          setup_command, source_url, submitter_email, variant_type, status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'pending')`,
        [
          row.id,
          model_name,
          params_b,
          quantization,
          device_category,
          device_name,
          ram_gb,
          runtime,
          tokens_per_sec,
          peak_ram_gb,
          heat_notes,
          use_case,
          setup_command,
          source_url,
          submitter_email,
          variant_type,
        ],
      );
    }

    return Response.json({
      ok: true,
      message: "Thanks. Your benchmark is in the review queue.",
    });
  } catch (error) {
    await logError("api.submissions", error);
    return Response.json({ error: "Could not save submission." }, { status: 500 });
  }
}
