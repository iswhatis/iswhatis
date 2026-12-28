export type DispatchPick = {
  model_name: string;
  device_name: string;
  tokens_per_sec: number;
  quantization: string;
};

export type DispatchSponsor = {
  slug: string;
  sponsor_name: string;
  tagline?: string | null;
};

export function renderWeeklyDispatch(input: {
  issueNumber: number;
  dateLabel: string;
  picks: DispatchPick[];
  sponsor: DispatchSponsor | null;
}): { subject: string; html: string; text: string } {
  const picks = input.picks.slice(0, 5);
  const subject = `IsWhatIs Weekly Dispatch #${input.issueNumber} — ${input.dateLabel}`;
  const sponsorLine = input.sponsor
    ? `Sponsored by ${input.sponsor.sponsor_name}${
        input.sponsor.tagline ? ` — ${input.sponsor.tagline}` : ""
      }`
    : null;
  const sponsorHref = input.sponsor
    ? `https://iswhatis.org/go/${encodeURIComponent(input.sponsor.slug)}`
    : null;

  const textPicks = picks
    .map(
      (pick, index) =>
        `${index + 1}. ${pick.model_name} on ${pick.device_name} — ${formatTok(pick.tokens_per_sec)} tok/s (${pick.quantization}) https://iswhatis.org`,
    )
    .join("\n");

  const text = [
    `IsWhatIs Weekly Dispatch`,
    `Issue #${input.issueNumber} · ${input.dateLabel}`,
    ``,
    `5 real local LLM picks:`,
    textPicks,
    ``,
    sponsorLine && sponsorHref ? `${sponsorLine}\n${sponsorHref}` : null,
    ``,
    `Real local LLM speeds on real hardware. No hype—just what actually runs.`,
    `https://iswhatis.org`,
    ``,
    `Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const htmlPicks = picks
    .map(
      (pick) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e4dfd4;font-family:Georgia,serif;font-size:16px;color:#121212;">
            <a href="https://iswhatis.org" style="color:#121212;text-decoration:none;font-weight:700;">${escapeHtml(pick.model_name)}</a>
            <span style="color:#5c584f;"> on ${escapeHtml(pick.device_name)}</span>
            <div style="font-family:ui-monospace,Menlo,monospace;font-size:14px;color:#c2410c;margin-top:4px;">
              ${escapeHtml(formatTok(pick.tokens_per_sec))} tok/s · ${escapeHtml(pick.quantization)}
            </div>
          </td>
        </tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f6f4ef;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f4ef;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fffdf8;border:1px solid #d9d4c8;">
            <tr>
              <td style="padding:28px 28px 8px;font-family:Georgia,serif;">
                <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#5c584f;">IsWhatIs Weekly Dispatch</div>
                <h1 style="margin:8px 0 0;font-size:28px;line-height:1.2;color:#121212;">5 real local LLM picks</h1>
                <p style="margin:8px 0 0;color:#5c584f;font-size:14px;">Issue #${input.issueNumber} · ${escapeHtml(input.dateLabel)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 20px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${htmlPicks}</table>
              </td>
            </tr>
            ${
              sponsorLine && sponsorHref
                ? `<tr>
              <td style="padding:0 28px 20px;font-family:Georgia,serif;font-size:14px;color:#5c584f;">
                <a href="${sponsorHref}" style="color:#121212;">${escapeHtml(sponsorLine)}</a>
              </td>
            </tr>`
                : ""
            }
            <tr>
              <td style="padding:0 28px 28px;font-family:Georgia,serif;font-size:13px;color:#5c584f;">
                Real local LLM speeds on real hardware. No hype—just what actually runs.<br />
                <a href="https://iswhatis.org" style="color:#121212;">iswhatis.org</a><br /><br />
                <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#5c584f;">Unsubscribe</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}

function formatTok(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, "").replace(/\.$/, "");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
