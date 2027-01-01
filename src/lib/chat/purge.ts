import { getSql } from "@/lib/db";
import { parseChatSessionId } from "@/lib/chat/session-id";

/** Off by default. Set CHAT_PURGE_ENABLED=true only after Vincent OKs retention. */
export function isChatPurgeEnabled(env: NodeJS.ProcessEnv = process.env) {
  return env.CHAT_PURGE_ENABLED === "true";
}

export function chatTranscriptRetentionDays(env: NodeJS.ProcessEnv = process.env) {
  const raw = Number(env.CHAT_TRANSCRIPT_RETENTION_DAYS);
  if (Number.isFinite(raw) && raw > 0) return Math.floor(raw);
  return 365;
}

export async function purgeExpiredChatSessions(env: NodeJS.ProcessEnv = process.env) {
  if (!isChatPurgeEnabled(env)) {
    return { skipped: true as const, deleted: 0, reason: "disabled" };
  }
  const sql = getSql();
  if (!sql) {
    return { skipped: true as const, deleted: 0, reason: "no_database" };
  }
  const days = chatTranscriptRetentionDays(env);
  try {
    const rows = (await sql.query(
      `DELETE FROM chat_sessions
       WHERE updated_at < now() - ($1::int * interval '1 day')
       RETURNING id`,
      [days],
    )) as { id: string }[];
    return { skipped: false as const, deleted: rows.length, days };
  } catch {
    return { skipped: true as const, deleted: 0, reason: "query_fail" };
  }
}

export async function deleteChatSessionById(sessionId: string | null) {
  const id = parseChatSessionId(sessionId);
  if (!id) return { deleted: false as const, reason: "no_session" };
  const sql = getSql();
  if (!sql) return { deleted: false as const, reason: "no_database" };
  try {
    const rows = (await sql.query(
      `DELETE FROM chat_sessions WHERE id = $1 RETURNING id`,
      [id],
    )) as { id: string }[];
    return { deleted: rows.length > 0, id };
  } catch {
    return { deleted: false as const, reason: "query_fail" };
  }
}
