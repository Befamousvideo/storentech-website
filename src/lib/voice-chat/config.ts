const DAY_MS = 24 * 60 * 60 * 1000;

function envFlag(value: string | undefined) {
  const flag = value?.trim().toLowerCase();
  return flag === "true" || flag === "1";
}

function envInt(value: string | undefined, fallback: number, min: number, max: number) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

function hasJwtCreds(env: Record<string, string | undefined>) {
  const key = env.VAPI_PRIVATE_API_KEY?.trim() || env.VAPI_PRIVATE_KEY?.trim();
  return Boolean(key && env.VAPI_ORG_ID?.trim());
}

/** Separate website assistant. Never the phone assistant 9e0a6184. Unused for enablement. */
export function websiteAssistantId(
  env: Record<string, string | undefined> = process.env,
) {
  return (
    env.VAPI_WEBSITE_ASSISTANT_ID?.trim() ||
    env.NEXT_PUBLIC_VAPI_WEBSITE_ASSISTANT_ID?.trim() ||
    ""
  );
}

export function isVoiceChatEnabled(env: Record<string, string | undefined> = process.env) {
  if (!envFlag(env.VOICE_CHAT_ENABLED)) return false;
  return hasJwtCreds(env);
}

export function voiceMaxSeconds(env: Record<string, string | undefined> = process.env) {
  return envInt(env.VOICE_MAX_SECONDS, 300, 15, 600);
}

export function voiceDailySessionCap(env: Record<string, string | undefined> = process.env) {
  return envInt(env.VOICE_DAILY_SESSION_CAP, 40, 0, 10_000);
}

export function voiceVisitorDailyCap(env: Record<string, string | undefined> = process.env) {
  return envInt(env.VOICE_VISITOR_DAILY_CAP, 2, 0, 20);
}

export const VOICE_IP_RATE = {
  windowMs: 10 * 60 * 1000,
  max: 8,
} as const;

export const VOICE_DAY_MS = DAY_MS;

export const VOICE_VISITOR_STORAGE_KEY = "storentech-voice-visitor";
