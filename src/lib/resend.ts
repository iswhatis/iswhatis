import { logError } from "@/lib/errors";

function apiKey(): string {
  return process.env.RESEND_API_KEY?.trim() ?? "";
}

export async function addResendContact(email: string): Promise<void> {
  const key = apiKey();
  const audience = process.env.RESEND_AUDIENCE_ID?.trim() ?? "";
  if (!key || !audience) return;
  try {
    const response = await fetch(
      `https://api.resend.com/audiences/${encodeURIComponent(audience)}/contacts`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, unsubscribed: false }),
      },
    );
    if (!response.ok && response.status !== 409) {
      await logError("resend.addContact", new Error(`Resend contact failed: ${response.status}`));
    }
  } catch (error) {
    await logError("resend.addContact", error);
  }
}

export async function sendResendEmail(input: {
  to: string[];
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const key = apiKey();
  if (!key || input.to.length === 0) return;
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "IsWhatIs <noreply@iswhatis.org>";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });
    if (!response.ok) {
      await logError("resend.send", new Error(`Resend send failed: ${response.status}`));
    }
  } catch (error) {
    await logError("resend.send", error);
  }
}
