import { NextResponse } from "next/server";
import { CALLBACK_CONFIRMATION } from "@/lib/chat/callback";
import { parseCallbackLead } from "@/lib/chat/callback-lead";
import { sendCallbackLeadEmail } from "@/lib/chat/email-callback";
import { upsertHubSpotCallbackLead } from "@/lib/chat/hubspot-callback";
import { buildConsentRecord, storeCallbackConsent } from "@/lib/chat/consent-store";
import {
  loadSessionTranscript,
  logChatEvent,
  markCallbackSubmitted,
  scheduleChatLog,
} from "@/lib/chat/log-session";
import { parseChatSessionId } from "@/lib/chat/session-id";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";

const CALLBACK_RATE_LIMIT = 5;
const CALLBACK_RATE_WINDOW_MS = 10 * 60 * 1000;

function logCallback(payload: Record<string, unknown>) {
  console.info(JSON.stringify({ scope: "chat-callback", ...payload }));
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = checkRateLimit(
    `chat-callback:${ip}`,
    CALLBACK_RATE_WINDOW_MS,
    CALLBACK_RATE_LIMIT,
  );
  if (!limited.ok) {
    return jsonError("Try again in a few minutes.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON.", 400);
  }

  const parsed = parseCallbackLead(body);
  if (!parsed.ok) {
    return jsonError(parsed.error, 400);
  }

  if (parsed.honeypot) {
    logCallback({ outcome: "honeypot" });
    return NextResponse.json({ ok: true, text: CALLBACK_CONFIRMATION });
  }

  const record =
    body !== null && typeof body === "object"
      ? (body as Record<string, unknown>)
      : {};
  const turnstileToken =
    typeof record.turnstileToken === "string" ? record.turnstileToken : "";
  const turnstile = await verifyTurnstile({
    token: turnstileToken,
    ip,
    requireInProduction: true,
  });
  if (!turnstile.ok) {
    logCallback({ outcome: "turnstile_fail", turnstile: "fail" });
    return jsonError("Could not verify this submission.", 400);
  }

  const sessionId = parseChatSessionId(record.sessionId ?? record.session_id);
  const transcript = (await loadSessionTranscript(sessionId)) || parsed.lead.summary;
  const consent = buildConsentRecord(parsed.lead.contactConsent);
  const lead = {
    ...parsed.lead,
    summary: transcript,
    consentAt: consent.consentAt,
    consentTextVersion: consent.consentTextVersion,
  };
  const pagePathRaw =
    typeof record.pagePath === "string"
      ? record.pagePath
      : typeof record.page_path === "string"
        ? record.page_path
        : "";
  const pagePath = pagePathRaw.trim().slice(0, 200);

  const consentStore = await storeCallbackConsent({
    sessionId,
    phone: lead.phone,
    email: lead.email,
    consentCallsTexts: lead.contactConsent,
    pagePath: pagePath || undefined,
    ip,
    userAgent: request.headers.get("user-agent") ?? "",
    source: "ask_a_question_callback",
  });
  if (!consentStore.stored) {
    logCallback({
      outcome: "callback_consent_store_failed",
      alert: true,
      tag: "callback_consent_store_failed",
      reason: consentStore.reason,
    });
  }

  const hubspot = await upsertHubSpotCallbackLead(lead);
  const email = await sendCallbackLeadEmail(lead);

  scheduleChatLog(async () => {
    await markCallbackSubmitted(sessionId);
    await logChatEvent(sessionId, "callback_submit");
  });

  logCallback({
    outcome: hubspot.ok || email.ok ? "delivered" : "undelivered",
    hubspot: hubspot.skipped ? "skipped" : hubspot.ok ? "ok" : "fail",
    hubspot_note: hubspot.skipped ? "skipped" : hubspot.noteOk ? "ok" : "fail",
    email: email.skipped ? "skipped" : email.ok ? "ok" : "fail",
    turnstile: turnstile.skipped ? "skipped" : "ok",
  });

  if (!hubspot.ok && !email.ok) {
    return jsonError("Could not send this just now. Try again.", 502);
  }

  return NextResponse.json({ ok: true, text: CALLBACK_CONFIRMATION });
}
