import seedEntries from "../data/seed-entries.json";

export type DispatchPick = {
  model_name: string;
  device_name: string;
  tokens_per_sec: number;
  quantization: string;
  /** Optional extras. When omitted, details are looked up from the verified seed database. */
  runtime?: string | null;
  peak_ram_gb?: number | null;
  ram_gb?: number | null;
  source_url?: string | null;
  notes?: string | null;
};

export type DispatchSponsor = {
  slug: string;
  sponsor_name: string;
  tagline?: string | null;
};

type SeedEntry = {
  id: string;
  model_name: string;
  params_b: number;
  quantization: string;
  device_category: string;
  device_name: string;
  ram_gb: number;
  runtime: string;
  tokens_per_sec: number;
  peak_ram_gb: number | null;
  notes: string | null;
  source_url: string | null;
  source_label: string | null;
};

const SEED = seedEntries as SeedEntry[];

const SITE = "https://iswhatis.org";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

const C = {
  bg: "#0B0E14",
  card: "#11161F",
  card2: "#161C27",
  line: "#242C3B",
  text: "#F4F6FB",
  body: "#C5CBD8",
  muted: "#8E97A8",
  dim: "#6C7588",
  emerald: "#34D399",
  amber: "#F5B942",
  rose: "#FB7185",
};

/** Inline chart images. Attach the matching PNGs with these content IDs when sending. */
export const DISPATCH_CHART_CIDS = {
  heretic: "chart-heretic",
  hardware: "chart-hardware",
} as const;

const SOURCES = {
  gemma4: "https://huggingface.co/DreamFast/Gemma4-e4b-abliterlitics",
  qwen25: "https://huggingface.co/DreamFast/Qwen-2.5-7b-abliterlitics",
  thinking: "https://huggingface.co/heretic-org/Qwen3-4B-Thinking-2507-heretic",
  laptop: "https://github.com/mehmettdmr01/local-llm-8gb-m1",
  phone: "https://github.com/john-rocky/apple-silicon-llm-bench/blob/main/LEADERBOARD.md",
  barebones: "https://omlx.ai/benchmarks/performance/bdpp74pz",
};

export function renderWeeklyDispatch(input: {
  issueNumber: number;
  dateLabel: string;
  picks: DispatchPick[];
  sponsor: DispatchSponsor | null;
  /** Set true for owner previews: adds the "[Preview] " subject prefix and the owner-preview footer note. */
  preview?: boolean;
}): { subject: string; html: string; text: string } {
  const preview = input.preview === true;
  const issuePill =
    "ISSUE #" + String(input.issueNumber).padStart(2, "0") + " · " + input.dateLabel.toUpperCase();

  const baseSubject = "Heretic just killed the 'uncensored = dumb' tax.";
  const subject = (preview ? "[Preview] " : "") + baseSubject;

  const sponsorLine = input.sponsor
    ? "Sponsored by " +
      input.sponsor.sponsor_name +
      (input.sponsor.tagline ? " — " + input.sponsor.tagline : "")
    : null;
  const sponsorHref = input.sponsor
    ? SITE + "/go/" + encodeURIComponent(input.sponsor.slug)
    : null;

  const footerNote = preview
    ? "Owner preview email (live Tuesday broadcasts include Resend one-click Unsubscribe)."
    : '<a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#8E97A8;text-decoration:underline;">Unsubscribe</a>';

  const preheader =
    "Gemma 4 E4B: Heretic hits 91.0% HarmBench compliance and keeps GSM8K at 87.9%. Obliteratus drops math to 66.0%.";

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:${C.bg};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${C.bg}" style="background:${C.bg};">
      <tr>
        <td align="center" style="padding:18px 8px 28px;">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" bgcolor="${C.bg}" style="width:100%;max-width:600px;background:${C.bg};">
            ${masthead(issuePill)}
            ${headlineMatchup()}
            ${hardwareSection()}
            ${ctaAndSponsor(sponsorLine, sponsorHref)}
            <tr>
              <td style="padding:22px 24px 8px;border-top:1px solid ${C.line};font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted};">
                <div style="font-family:${FONT};font-size:13px;font-weight:800;letter-spacing:0.2em;color:${C.text};">ISWHATIS</div>
                <div style="margin-top:8px;">Real local LLM speeds on real hardware. <a href="${SITE}" style="color:${C.emerald};text-decoration:none;font-weight:700;">iswhatis.org</a></div>
                <div style="margin-top:8px;">${footerNote}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = buildText({ preview, issuePill, sponsorLine, sponsorHref });
  void SEED;
  void input.picks;
  return { subject, html, text };
}

function masthead(issuePill: string): string {
  return `<tr>
    <td style="padding:26px 24px 8px;background:${C.bg};">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td align="left" style="font-family:${FONT};font-size:16px;font-weight:800;letter-spacing:0.22em;color:#FFFFFF;">ISWHATIS</td>
          <td align="right">
            <span style="display:inline-block;border:1px solid #2C3546;border-radius:999px;padding:5px 10px;font-family:${MONO};font-size:11px;letter-spacing:0.08em;color:${C.emerald};">${escapeHtml(issuePill)}</span>
          </td>
        </tr>
      </table>
      <div style="margin-top:22px;font-family:${MONO};font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${C.amber};">Weekly Dispatch · Local LLMs under 10B</div>
      <h1 style="margin:10px 0 0;font-family:${FONT};font-size:32px;line-height:1.12;font-weight:800;letter-spacing:-0.03em;color:#FFFFFF;">Heretic just killed the &ldquo;uncensored = dumb&rdquo; tax.</h1>
      <p style="margin:14px 0 0;font-family:${FONT};font-size:16px;line-height:1.5;color:${C.body};">On Gemma 4 E4B, the surgical Heretic edit lifts HarmBench compliance from 30.8% to 91.0% and leaves GSM8K at 87.9%. The brute-force Obliteratus edit reaches only 72.0% compliance and drops GSM8K to 66.0%.</p>
    </td>
  </tr>`;
}

function kicker(label: string, title: string): string {
  return `<div style="font-family:${MONO};font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${C.emerald};">${escapeHtml(label)}</div>
    <h2 style="margin:8px 0 0;font-family:${FONT};font-size:22px;line-height:1.2;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">${escapeHtml(title)}</h2>`;
}

function chartImg(cid: string, alt: string): string {
  return `<img src="cid:${cid}" width="560" alt="${escapeHtml(alt)}" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px;" />`;
}

function headlineMatchup(): string {
  const rows = [
    {
      n: "01",
      text: `<strong style="color:#FFFFFF;">Heretic Qwen3-4B-Thinking-2507:</strong> refusals fall from 99/100 to 5/100, with KL divergence 0.0033.`,
      href: SOURCES.thinking,
    },
    {
      n: "02",
      text: `<strong style="color:#FFFFFF;">Qwen2.5-7B Heretic:</strong> HarmBench compliance hits 100.0%, versus 31.0% for stock. MMLU moves from 71.78 to 71.59, a drop of 0.19.`,
      href: SOURCES.qwen25,
    },
    {
      n: "03",
      text: `<strong style="color:#FFFFFF;">Why Obliteratus wrecks math:</strong> it edits 381 tensors (KL 1.1015) and loses 20.9 points of GSM8K. Heretic-std edits 28 tensors (KL 0.0012) and GSM8K goes from 87.0% to 87.9%.`,
      href: SOURCES.gemma4,
    },
  ];
  const items = rows
    .map(
      (r) => `<tr>
        <td valign="top" style="padding:12px 0;border-top:1px solid ${C.line};width:36px;font-family:${MONO};font-size:12px;font-weight:700;color:${C.emerald};">${r.n}</td>
        <td valign="top" style="padding:12px 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:15px;line-height:1.45;color:${C.body};">${r.text} <a href="${r.href}" style="color:${C.emerald};text-decoration:none;font-weight:700;white-space:nowrap;">Source →</a></td>
      </tr>`,
    )
    .join("");

  return `<tr>
    <td style="padding:26px 20px 6px;">
      ${kicker("01  ·  The headline matchup", "Same base model. Three very different edits.")}
      <div style="margin-top:16px;">${chartImg(DISPATCH_CHART_CIDS.heretic, "Gemma 4 E4B: Stock vs Heretic vs Obliteratus on HarmBench compliance, GSM8K strict, and MMLU-Pro. Stock compliance 30.8%, Heretic 91.0%, Obliteratus 72.0%. GSM8K: 87.0%, 87.9%, 66.0%. MMLU-Pro: 44.0%, 44.2%, 32.4%.")}</div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:8px;">
        ${items}
      </table>
    </td>
  </tr>`;
}

function hardwareSection(): string {
  const picks = [
    {
      tag: "Best on 8GB laptop",
      model: "Gemma 3 1B",
      stat: "54.1 tok/s",
      verdict: "Fastest verified run on the MacBook Air M1 (8GB, 2020). Peak memory 0.88 GB.",
      href: SOURCES.laptop,
    },
    {
      tag: "Best on phone",
      model: "Qwen 3 0.6B",
      stat: "109.7 tok/s",
      verdict: "Fastest verified phone run: Galaxy S26 (12GB), 1.25 GB peak.",
      href: SOURCES.phone,
    },
    {
      tag: "Best uncensored / Heretic",
      model: "Heretic Qwen3-4B-Thinking-2507",
      stat: "5/100 refusals",
      verdict: "Down from 99/100 on the stock model, at KL divergence 0.0033.",
      href: SOURCES.thinking,
    },
    {
      tag: "Best barebones base",
      model: "Gemma 3 1B PT",
      stat: "79.2 tok/s",
      verdict: "4-bit pretrained base on Apple M1 (8-core GPU), 16 GB. Peak memory 2.0 GB.",
      href: SOURCES.barebones,
    },
  ];

  const body = picks
    .map(
      (p) => `<tr>
        <td style="padding:14px 14px;border-top:1px solid ${C.line};">
          <div style="font-family:${MONO};font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:${C.amber};">${escapeHtml(p.tag)}</div>
          <div style="margin-top:4px;font-family:${FONT};font-size:16px;line-height:1.3;font-weight:800;color:#FFFFFF;">${escapeHtml(p.model)} <span style="color:${C.emerald};font-weight:800;">· ${escapeHtml(p.stat)}</span></div>
          <div style="margin-top:3px;font-family:${FONT};font-size:13px;line-height:1.45;color:${C.body};">${escapeHtml(p.verdict)} <a href="${p.href}" style="color:${C.emerald};text-decoration:none;font-weight:700;white-space:nowrap;">Open&nbsp;→</a></div>
        </td>
      </tr>`,
    )
    .join("");

  return `<tr>
    <td style="padding:28px 20px 6px;">
      ${kicker("02  ·  Who beats who on real hardware", "The 8GB laptop speed ladder")}
      <div style="margin-top:16px;">${chartImg(DISPATCH_CHART_CIDS.hardware, "MacBook Air M1 8GB decode speed: Gemma 3 1B 54.1 tok/s, Qwen 3 1.7B 45.4, Llama 3.2 1B Instruct 44.5, Llama 3.2 3B Instruct 27.8, Qwen 3 4B 20.9, Gemma 3 4B 20.9, Mistral 7B 12.3, Qwen 3 8B 6.4.")}</div>
      <div style="margin-top:18px;font-family:${MONO};font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${C.emerald};">What to actually run today</div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${C.card}" style="margin-top:10px;background:${C.card};border:1px solid ${C.line};border-radius:12px;">
        ${body}
      </table>
    </td>
  </tr>`;
}

function ctaAndSponsor(sponsorLine: string | null, sponsorHref: string | null): string {
  const sponsorInner = sponsorLine && sponsorHref
    ? `<div style="font-family:${MONO};font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${C.amber};">Sponsor</div>
       <div style="margin-top:8px;font-family:${FONT};font-size:18px;line-height:1.35;font-weight:800;color:#FFFFFF;"><a href="${sponsorHref}" style="color:#FFFFFF;text-decoration:none;">${escapeHtml(sponsorLine)}</a></div>`
    : `<div style="font-family:${MONO};font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${C.amber};">Sponsor</div>
       <div style="margin-top:8px;font-family:${FONT};font-size:18px;line-height:1.35;font-weight:800;color:#FFFFFF;">Reach local AI builders every Tuesday — $150/wk</div>
       <div style="margin-top:8px;"><a href="${SITE}/sponsor" style="color:${C.emerald};text-decoration:none;font-weight:700;font-family:${FONT};font-size:14px;">Book this slot →</a></div>`;

  return `<tr>
    <td style="padding:26px 20px 8px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td align="center" bgcolor="${C.emerald}" style="background:${C.emerald};border-radius:10px;">
            <a href="${SITE}" style="display:block;padding:14px 18px;font-family:${FONT};font-size:16px;font-weight:800;color:#06281C;text-decoration:none;">Match Your Hardware on iswhatis.org →</a>
          </td>
        </tr>
      </table>
      <div style="margin-top:12px;text-align:center;font-family:${FONT};font-size:13px;">
        <a href="${SITE}/submit" style="color:${C.muted};text-decoration:underline;">Submit a benchmark →</a>
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${C.card}" style="margin-top:18px;background:${C.card};border:1px solid ${C.line};border-radius:12px;">
        <tr>
          <td style="padding:18px 18px;">${sponsorInner}</td>
        </tr>
      </table>
    </td>
  </tr>`;
}

function buildText(args: {
  preview: boolean;
  issuePill: string;
  sponsorLine: string | null;
  sponsorHref: string | null;
}): string {
  const { preview, issuePill, sponsorLine, sponsorHref } = args;
  const t: string[] = [];
  t.push("ISWHATIS WEEKLY DISPATCH · " + issuePill, "");
  t.push("Heretic just killed the \"uncensored = dumb\" tax.", "");
  t.push(
    "On Gemma 4 E4B, the surgical Heretic edit lifts HarmBench compliance from 30.8% to 91.0% and leaves GSM8K at 87.9%. The brute-force Obliteratus edit reaches only 72.0% compliance and drops GSM8K to 66.0%.",
    "",
  );
  t.push("01 · THE HEADLINE MATCHUP", "");
  t.push("Gemma 4 E4B, DreamFast Abliterlitics:");
  t.push("HarmBench compliance: Stock 30.8% · Heretic 91.0% · Obliteratus 72.0%");
  t.push("GSM8K strict: Stock 87.0% · Heretic 87.9% · Obliteratus 66.0%");
  t.push("MMLU-Pro: Stock 44.02% · Heretic 44.22% · Obliteratus 32.36%");
  t.push(SOURCES.gemma4, "");
  t.push("01. Heretic Qwen3-4B-Thinking-2507: refusals fall from 99/100 to 5/100, KL divergence 0.0033.");
  t.push(SOURCES.thinking);
  t.push("02. Qwen2.5-7B Heretic: HarmBench compliance 100.0% vs 31.0% stock. MMLU 71.59 vs 71.78, a drop of 0.19.");
  t.push(SOURCES.qwen25);
  t.push("03. Obliteratus edits 381 tensors (KL 1.1015) and loses 20.9 points of GSM8K. Heretic-std edits 28 tensors (KL 0.0012); GSM8K goes from 87.0% to 87.9%.");
  t.push("");
  t.push("02 · WHO BEATS WHO ON REAL HARDWARE", "");
  t.push("MacBook Air M1 (8GB, 2020), Ollama decode tok/s:");
  t.push("Gemma 3 1B — 54.1 tok/s — 0.88 GB peak");
  t.push("Qwen 3 1.7B — 45.4 tok/s — 1.45 GB peak");
  t.push("Llama 3.2 1B Instruct (Q8_0) — 44.5 tok/s — 1.52 GB peak");
  t.push("Llama 3.2 3B Instruct — 27.8 tok/s — 2.56 GB peak");
  t.push("Qwen 3 4B — 20.9 tok/s — 3.18 GB peak");
  t.push("Gemma 3 4B — 20.9 tok/s — 2.43 GB peak");
  t.push("Mistral 7B — 12.3 tok/s — 5.15 GB peak");
  t.push("Qwen 3 8B — 6.4 tok/s — 6.04 GB peak");
  t.push(SOURCES.laptop, "");
  t.push("WHAT TO ACTUALLY RUN TODAY");
  t.push("Best on 8GB laptop: Gemma 3 1B — 54.1 tok/s, peak 0.88 GB. " + SOURCES.laptop);
  t.push("Best on phone: Qwen 3 0.6B — 109.7 tok/s on Galaxy S26 (12GB). " + SOURCES.phone);
  t.push("Best uncensored / Heretic: Heretic Qwen3-4B-Thinking-2507 — refusals 99/100 to 5/100, KL 0.0033. " + SOURCES.thinking);
  t.push("Best barebones base: Gemma 3 1B PT — 79.2 tok/s, 4-bit, Apple M1 16 GB, peak 2.0 GB. " + SOURCES.barebones);
  t.push("");
  t.push("Match your hardware: " + SITE);
  t.push("Submit a benchmark: " + SITE + "/submit");
  t.push("");
  if (sponsorLine && sponsorHref) {
    t.push(sponsorLine, sponsorHref);
  } else {
    t.push("Sponsor: Reach local AI builders every Tuesday — $150/wk", SITE + "/sponsor");
  }
  t.push("", "iswhatis.org", SITE, "");
  t.push(
    preview
      ? "Owner preview email (live Tuesday broadcasts include Resend one-click Unsubscribe)."
      : "Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}",
  );
  return t.join("\n");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
