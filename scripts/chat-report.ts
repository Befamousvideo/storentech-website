/**
 * Weekly Ask a Question report for Mary.
 * Uses DATABASE_URL (same as free_map_leads). No public endpoint.
 *
 *   npm run chat:report
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getSql } from "@/lib/db";
import { buildChatReport } from "@/lib/chat/report";

type SessionRow = {
  id: string;
  callback_submitted: boolean;
  created_at: string;
};

type TurnRow = {
  session_id: string;
  turn_index: number;
  question: string;
  mode: string;
  created_at: string;
};

type EventRow = {
  session_id: string;
  event_type: string;
  created_at: string;
};

async function main() {
  const sql = getSql();
  if (!sql) {
    console.error("DATABASE_URL is required.");
    process.exit(1);
  }

  const until = new Date();
  const since = new Date(until.getTime() - 7 * 24 * 60 * 60 * 1000);

  const sessions = (await sql.query(
    `SELECT id, callback_submitted, created_at
     FROM chat_sessions
     WHERE created_at >= $1 AND created_at < $2
     ORDER BY created_at ASC`,
    [since.toISOString(), until.toISOString()],
  )) as SessionRow[];

  const turns = (await sql.query(
    `SELECT session_id, turn_index, question, mode, created_at
     FROM chat_turns
     WHERE created_at >= $1 AND created_at < $2
     ORDER BY session_id, turn_index`,
    [since.toISOString(), until.toISOString()],
  )) as TurnRow[];

  const events = (await sql.query(
    `SELECT session_id, event_type, created_at
     FROM chat_events
     WHERE created_at >= $1 AND created_at < $2`,
    [since.toISOString(), until.toISOString()],
  )) as EventRow[];

  const report = buildChatReport({
    since,
    until,
    sessions: sessions.map((row) => ({
      id: row.id,
      callbackSubmitted: Boolean(row.callback_submitted),
      createdAt: String(row.created_at),
    })),
    turns: turns.map((row) => ({
      sessionId: row.session_id,
      turnIndex: row.turn_index,
      question: row.question,
      mode: row.mode,
      createdAt: String(row.created_at),
    })),
    events: events.map((row) => ({
      sessionId: row.session_id,
      eventType: row.event_type,
      createdAt: String(row.created_at),
    })),
  });

  const dir = join(process.cwd(), "artifacts");
  mkdirSync(dir, { recursive: true });
  const stamp = since.toISOString().slice(0, 10);
  const mdPath = join(dir, `mary-chat-report-${stamp}.md`);
  const csvPath = join(dir, `mary-chat-report-${stamp}.csv`);
  writeFileSync(mdPath, report.markdown);
  writeFileSync(csvPath, `${report.csv}\n`);
  console.log(report.markdown);
  console.log(`markdown: ${mdPath}`);
  console.log(`csv: ${csvPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Report failed.");
  process.exit(1);
});
