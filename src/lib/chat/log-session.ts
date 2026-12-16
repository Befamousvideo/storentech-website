import { after } from "next/server";
import { getSql } from "@/lib/db";
import type { ChatClientContext } from "@/lib/chat/session-context";
import { parseChatSessionId } from "@/lib/chat/session-id";

export const CHAT_LOG_CAPS = {
  question: 500,
  answer: 4000,
  transcript: 12000,
} as const;

export type ChatTurnLog = ChatClientContext & {
  turnIndex: number;
  question: string;
  answer: string;
  mode: string;
  ttftMs: number | null;
  totalMs: number | null;
};

export type ChatTurnRow = {
  turn_index: number;
  question: string;
  answer: string;
  mode: string;
  created_at: string;
};

function clip(value: string | null | undefined, max: number) {
  if (!value) return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

function logFail() {
  console.info(JSON.stringify({ scope: "chat-log", outcome: "fail" }));
}

export function scheduleChatLog(task: () => Promise<unknown>) {
  const run = () => Promise.resolve(task()).catch(() => logFail());
  if (process.env.VITEST === "true") {
    void run();
    return;
  }
  try {
    after(run);
  } catch {
    void run();
  }
}

async function upsertSession(ctx: ChatClientContext) {
  const sql = getSql();
  if (!sql || !ctx.sessionId) return false;
  await sql.query(
    `INSERT INTO chat_sessions (
       id, page_path, referrer, utm_source, utm_medium, utm_campaign,
       utm_term, utm_content
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (id) DO UPDATE SET
       updated_at = now(),
       page_path = COALESCE(EXCLUDED.page_path, chat_sessions.page_path),
       referrer = COALESCE(EXCLUDED.referrer, chat_sessions.referrer),
       utm_source = COALESCE(EXCLUDED.utm_source, chat_sessions.utm_source),
       utm_medium = COALESCE(EXCLUDED.utm_medium, chat_sessions.utm_medium),
       utm_campaign = COALESCE(EXCLUDED.utm_campaign, chat_sessions.utm_campaign),
       utm_term = COALESCE(EXCLUDED.utm_term, chat_sessions.utm_term),
       utm_content = COALESCE(EXCLUDED.utm_content, chat_sessions.utm_content)`,
    [
      ctx.sessionId,
      ctx.pagePath,
      ctx.referrer,
      ctx.utmSource,
      ctx.utmMedium,
      ctx.utmCampaign,
      ctx.utmTerm,
      ctx.utmContent,
    ],
  );
  return true;
}

export async function logChatTurn(entry: ChatTurnLog) {
  const sessionId = parseChatSessionId(entry.sessionId);
  if (!sessionId) return { stored: false as const, reason: "no_session" };
  const sql = getSql();
  if (!sql) return { stored: false as const, reason: "no_database" };

  const payload = {
    sessionId,
    turnIndex: Math.max(1, Math.floor(entry.turnIndex) || 1),
    question: clip(entry.question, CHAT_LOG_CAPS.question),
    answer: clip(entry.answer, CHAT_LOG_CAPS.answer),
    mode: clip(entry.mode, 32) || "matched",
    ttftMs: entry.ttftMs == null ? null : Math.round(entry.ttftMs),
    totalMs: entry.totalMs == null ? null : Math.round(entry.totalMs),
    pagePath: entry.pagePath,
    referrer: entry.referrer,
    utmSource: entry.utmSource,
    utmMedium: entry.utmMedium,
    utmCampaign: entry.utmCampaign,
    utmTerm: entry.utmTerm,
    utmContent: entry.utmContent,
  };

  try {
    await upsertSession(payload);
    await sql.query(
      `INSERT INTO chat_turns (
         session_id, turn_index, question, answer, mode, ttft_ms, total_ms
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (session_id, turn_index) DO NOTHING`,
      [
        payload.sessionId,
        payload.turnIndex,
        payload.question,
        payload.answer,
        payload.mode,
        payload.ttftMs,
        payload.totalMs,
      ],
    );
    return { stored: true as const };
  } catch {
    logFail();
    return { stored: false as const, reason: "query_fail" };
  }
}

export type ChatEventType = "book_a_call_click" | "callback_submit" | "voice_session";

export async function logChatEvent(
  sessionId: string | null,
  eventType: ChatEventType,
  pagePath: string | null = null,
) {
  const id = parseChatSessionId(sessionId);
  if (!id) return { stored: false as const };
  const sql = getSql();
  if (!sql) return { stored: false as const };
  try {
    await upsertSession({
      sessionId: id,
      pagePath,
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
      utmTerm: null,
      utmContent: null,
    });
    await sql.query(
      `INSERT INTO chat_events (session_id, event_type, page_path)
       VALUES ($1, $2, $3)`,
      [id, eventType, pagePath],
    );
    return { stored: true as const };
  } catch {
    logFail();
    return { stored: false as const };
  }
}

export async function markCallbackSubmitted(sessionId: string | null) {
  const id = parseChatSessionId(sessionId);
  if (!id) return;
  const sql = getSql();
  if (!sql) return;
  try {
    await sql.query(
      `UPDATE chat_sessions
       SET callback_submitted = true,
           callback_submitted_at = now(),
           updated_at = now()
       WHERE id = $1`,
      [id],
    );
  } catch {
    logFail();
  }
}

export function formatSessionTranscript(turns: ChatTurnRow[]) {
  const text = turns
    .map(
      (row) =>
        `Visitor: ${row.question}\nAssistant: ${row.answer}`,
    )
    .join("\n\n");
  return text.slice(0, CHAT_LOG_CAPS.transcript);
}

export async function loadSessionTranscript(sessionId: string | null) {
  const id = parseChatSessionId(sessionId);
  if (!id) return null;
  const sql = getSql();
  if (!sql) return null;
  try {
    const rows = (await sql.query(
      `SELECT turn_index, question, answer, mode, created_at
       FROM chat_turns
       WHERE session_id = $1
       ORDER BY turn_index ASC`,
      [id],
    )) as ChatTurnRow[];
    if (!rows.length) return null;
    return formatSessionTranscript(rows);
  } catch {
    logFail();
    return null;
  }
}
