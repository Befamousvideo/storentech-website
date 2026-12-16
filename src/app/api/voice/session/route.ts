import { NextResponse } from "next/server";
import { logChatEvent, scheduleChatLog } from "@/lib/chat/log-session";
import { parseChatClientContext } from "@/lib/chat/session-context";
import { parseChatSessionId } from "@/lib/chat/session-id";
import { clientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { inspectVoiceCaps, recordVoiceCaps } from "@/lib/voice-chat/caps";
import { isVoiceChatEnabled, voiceMaxSeconds } from "@/lib/voice-chat/config";
import { signVoiceTurnToken, voiceTurnSecret } from "@/lib/voice-chat/turn-token";
import { hasVapiJwtCredentials, signVapiPublicJwt } from "@/lib/voice-chat/vapi-jwt";
import { buildWebsiteVoiceAssistant } from "@/lib/voice-chat/website-assistant";

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status });
}

export async function GET() {
  const enabled = isVoiceChatEnabled();
  return json({
    ok: true,
    enabled,
    maxSeconds: voiceMaxSeconds(),
  });
}

export async function POST(request: Request) {
  if (!isVoiceChatEnabled() || !hasVapiJwtCredentials() || !voiceTurnSecret()) {
    return json(
      { ok: false, enabled: false, error: "Voice chat is not configured." },
      503,
    );
  }

  const ip = clientIp(request);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid JSON." }, 400);
  }

  const record =
    body !== null && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const visitorId = parseChatSessionId(record.visitorId ?? record.visitor_id);
  const ctx = parseChatClientContext(body);
  if (!visitorId) {
    return json({ ok: false, error: "Invalid visitor." }, 400);
  }
  if (!ctx.sessionId) {
    return json({ ok: false, error: "Invalid session." }, 400);
  }

  const turnstileToken =
    typeof record.turnstileToken === "string" ? record.turnstileToken : "";
  const turnstile = await verifyTurnstile({
    token: turnstileToken,
    ip,
    requireInProduction: true,
  });
  if (!turnstile.ok) {
    return json({ ok: false, error: "Could not verify this request." }, 400);
  }

  const caps = await inspectVoiceCaps({ ip, visitorId });
  if (!caps.ok) {
    return json(
      { ok: false, error: "cap", reason: caps.reason, enabled: true },
      429,
    );
  }

  recordVoiceCaps({ ip, visitorId });
  scheduleChatLog(() => logChatEvent(ctx.sessionId, "voice_session", ctx.pagePath));

  const maxSeconds = voiceMaxSeconds();
  const jwt = signVapiPublicJwt();
  const turnToken = signVoiceTurnToken(ctx.sessionId);
  if (!jwt || !turnToken) {
    return json(
      { ok: false, enabled: false, error: "Voice chat is not configured." },
      503,
    );
  }
  const assistant = buildWebsiteVoiceAssistant(process.env, maxSeconds, {
    sessionId: ctx.sessionId,
    turnToken,
  });

  return json({
    ok: true,
    enabled: true,
    maxSeconds,
    jwt,
    turnToken,
    assistant,
  });
}
