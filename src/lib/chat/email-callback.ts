import "server-only";

import {
  CALLBACK_NOTIFY_EMAIL,
  callbackNoteBody,
  type CallbackLead,
} from "@/lib/chat/callback-lead";

type EmailResult = {
  ok: boolean;
  skipped: boolean;
};

export async function sendCallbackLeadEmail(
  lead: CallbackLead,
  env: Record<string, string | undefined> = process.env,
): Promise<EmailResult> {
  const apiKey = env.RESEND_API_KEY?.trim() ?? "";
  const from = env.RESEND_FROM_EMAIL?.trim() ?? "";
  const to = env.CALLBACK_NOTIFY_EMAIL?.trim() || CALLBACK_NOTIFY_EMAIL;
  if (!apiKey || !from) {
    return { ok: false, skipped: true };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Ask a Question callback request",
        text: [
          `Name: ${lead.name}`,
          `Phone: ${lead.phone}`,
          `Email: ${lead.email}`,
          `Company: ${lead.company}`,
          callbackNoteBody(lead),
        ].join("\n"),
      }),
    });
    return { ok: response.ok, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  }
}
