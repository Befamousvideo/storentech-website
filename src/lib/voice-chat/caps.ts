import { getSql } from "@/lib/db";
import { checkRateLimit, peekRateLimit } from "@/lib/rate-limit";
import {
  VOICE_DAY_MS,
  VOICE_IP_RATE,
  voiceDailySessionCap,
  voiceVisitorDailyCap,
} from "@/lib/voice-chat/config";

export type VoiceCapReason = "ip" | "visitor" | "global";

async function globalVoiceSessionsToday() {
  const sql = getSql();
  if (!sql) return 0;
  try {
    const rows = (await sql.query(
      `SELECT COUNT(*)::int AS count
       FROM chat_events
       WHERE event_type = 'voice_session'
         AND created_at >= date_trunc('day', now())`,
    )) as Array<{ count: number }>;
    return Number(rows[0]?.count ?? 0);
  } catch {
    return 0;
  }
}

export async function inspectVoiceCaps(input: {
  ip: string;
  visitorId: string;
  env?: Record<string, string | undefined>;
}): Promise<{ ok: true } | { ok: false; reason: VoiceCapReason }> {
  const env = input.env ?? process.env;
  const visitorCap = voiceVisitorDailyCap(env);
  const globalCap = voiceDailySessionCap(env);
  const ip = peekRateLimit(`voice-session:${input.ip}`, VOICE_IP_RATE.windowMs, VOICE_IP_RATE.max);
  if (!ip.ok) return { ok: false, reason: "ip" };
  const visitor = peekRateLimit(
    `voice-daily-visitor:${input.visitorId}`,
    VOICE_DAY_MS,
    visitorCap,
  );
  if (!visitor.ok) return { ok: false, reason: "visitor" };
  const memoryGlobal = peekRateLimit("voice-daily-global", VOICE_DAY_MS, globalCap);
  if (!memoryGlobal.ok) return { ok: false, reason: "global" };
  const stored = await globalVoiceSessionsToday();
  if (stored >= globalCap) return { ok: false, reason: "global" };
  return { ok: true };
}

export function recordVoiceCaps(input: { ip: string; visitorId: string }) {
  checkRateLimit(`voice-session:${input.ip}`, VOICE_IP_RATE.windowMs, VOICE_IP_RATE.max);
  checkRateLimit(
    `voice-daily-visitor:${input.visitorId}`,
    VOICE_DAY_MS,
    voiceVisitorDailyCap(),
  );
  checkRateLimit("voice-daily-global", VOICE_DAY_MS, voiceDailySessionCap());
}
