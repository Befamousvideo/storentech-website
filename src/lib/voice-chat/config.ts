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

export function isVoiceChatEnabled(env: Record<string, string | undefined> = process.env) {
  if (!envFlag(env.VOICE_CHAT_ENABLED)) return false;
  if (!env.NEXT_PUBLIC_VAPI_PUBLIC_KEY?.trim()) return false;
  if (!env.NEXT_PUBLIC_VAPI_ASSISTANT_ID?.trim()) return false;
  return true;
}

export function voiceMaxSeconds(env: Record<string, string | undefined> = process.env) {
  return envInt(env.VOICE_MAX_SECONDS, 180, 15, 600);
}

export function voiceDailySessionCap(env: Record<string, string | undefined> = process.env) {
  return envInt(env.VOICE_DAILY_SESSION_CAP, 50, 0, 10_000);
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
