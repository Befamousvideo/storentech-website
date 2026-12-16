import "server-only";
import { isProductionDeployment } from "@/lib/chat/enabled";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Server Turnstile check. Callers in this repo:
 * - POST /api/chat/callback — requireInProduction: true
 * - POST /api/voice/session — requireInProduction: true
 * POST /api/voice/turn does not call this helper. Turns are gated by a
 * short-lived HMAC session token issued by POST /api/voice/session.
 * Site contact forms do not use this helper. Keep the default skip-when-unset
 * so those forms stay unchanged if they later share it.
 */
export async function verifyTurnstile(input: {
  token: string;
  ip: string;
  env?: Record<string, string | undefined>;
  requireInProduction?: boolean;
}): Promise<{ ok: boolean; skipped: boolean }> {
  const env = input.env ?? process.env;
  const secret = env.TURNSTILE_SECRET_KEY?.trim() ?? "";
  if (!secret) {
    if (input.requireInProduction && isProductionDeployment(env)) {
      return { ok: false, skipped: false };
    }
    return { ok: true, skipped: true };
  }
  const token = input.token.trim();
  if (!token) {
    return { ok: false, skipped: false };
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (input.ip && input.ip !== "unknown") {
    body.set("remoteip", input.ip);
  }

  try {
    const response = await fetch(SITEVERIFY, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const payload = (await response.json()) as { success?: boolean };
    return { ok: payload.success === true, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  }
}
