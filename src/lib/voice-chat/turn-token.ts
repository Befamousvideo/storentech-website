import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { parseChatSessionId } from "@/lib/chat/session-id";
import { voiceMaxSeconds } from "@/lib/voice-chat/config";

/** Extra time after the call cap so the last turns can still POST. */
export const VOICE_TURN_TOKEN_GRACE_SECONDS = 120;

type Env = Record<string, string | undefined>;

function envOf(env?: Env) {
  return env ?? process.env;
}

let cronFallbackWarned = false;

export function resetVoiceTurnSecretFallbackWarningForTests() {
  cronFallbackWarned = false;
}

/** Prefer VOICE_TURN_SECRET. CRON_SECRET is a last-resort HMAC secret. */
export function voiceTurnSecret(env: Env = process.env) {
  const dedicated = env.VOICE_TURN_SECRET?.trim() || "";
  if (dedicated) return dedicated;
  const fallback = env.CRON_SECRET?.trim() || "";
  if (fallback && !cronFallbackWarned) {
    cronFallbackWarned = true;
    console.warn(
      "VOICE_TURN_SECRET is unset; falling back to CRON_SECRET for voice turn HMAC.",
    );
  }
  return fallback;
}

export function voiceTurnTokenTtlSeconds(env: Env = process.env) {
  return voiceMaxSeconds(env) + VOICE_TURN_TOKEN_GRACE_SECONDS;
}

function hmacHex(secret: string, body: string) {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function signVoiceTurnToken(
  sessionId: string,
  env?: Env,
  now = Date.now(),
) {
  const sid = parseChatSessionId(sessionId);
  const secret = voiceTurnSecret(envOf(env));
  if (!sid || !secret) return null;
  const exp = Math.floor(now / 1000) + voiceTurnTokenTtlSeconds(envOf(env));
  const body = `${sid}.${exp}`;
  return `${body}.${hmacHex(secret, body)}`;
}

export function verifyVoiceTurnToken(
  token: unknown,
  sessionId: string,
  env?: Env,
  now = Date.now(),
) {
  if (typeof token !== "string" || !token.trim()) return false;
  const sid = parseChatSessionId(sessionId);
  const secret = voiceTurnSecret(envOf(env));
  if (!sid || !secret) return false;
  const parts = token.trim().split(".");
  if (parts.length !== 3) return false;
  const [tokenSid, expRaw, mac] = parts;
  if (!tokenSid || !expRaw || !mac) return false;
  if (tokenSid !== sid) return false;
  const exp = Number(expRaw);
  if (!Number.isInteger(exp) || exp * 1000 <= now) return false;
  const body = `${tokenSid}.${expRaw}`;
  return safeEqual(mac, hmacHex(secret, body));
}
