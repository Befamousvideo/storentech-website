export type ChatReportSession = {
  id: string;
  callbackSubmitted: boolean;
  createdAt: string;
};

export type ChatReportTurn = {
  sessionId: string;
  turnIndex: number;
  question: string;
  mode: string;
  createdAt: string;
};

export type ChatReportEvent = {
  sessionId: string;
  eventType: string;
  createdAt: string;
};

export type ChatReportInput = {
  since: Date;
  until: Date;
  sessions: ChatReportSession[];
  turns: ChatReportTurn[];
  events: ChatReportEvent[];
};

function normalizeQuestion(question: string) {
  return question.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 120);
}

function countBy(values: string[]) {
  const map = new Map<string, number>();
  for (const value of values) {
    if (!value) continue;
    map.set(value, (map.get(value) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([label, count]) => ({ label, count }));
}

export function buildChatReport(input: ChatReportInput) {
  const sessionIds = new Set(input.sessions.map((row) => row.id));
  const turnsBySession = new Map<string, ChatReportTurn[]>();
  for (const turn of input.turns) {
    const list = turnsBySession.get(turn.sessionId) ?? [];
    list.push(turn);
    turnsBySession.set(turn.sessionId, list);
  }
  for (const list of turnsBySession.values()) {
    list.sort((a, b) => a.turnIndex - b.turnIndex);
  }

  const bookClicks = new Set(
    input.events
      .filter((row) => row.eventType === "book_a_call_click")
      .map((row) => row.sessionId),
  );
  const callbackSessions = new Set(
    input.sessions.filter((row) => row.callbackSubmitted).map((row) => row.id),
  );
  const contacted = new Set([...bookClicks, ...callbackSessions]);

  const turnCounts = input.sessions.map(
    (row) => turnsBySession.get(row.id)?.length ?? 0,
  );
  const avgTurns =
    turnCounts.length === 0
      ? 0
      : turnCounts.reduce((sum, n) => sum + n, 0) / turnCounts.length;

  const dropOff = countBy(
    input.sessions
      .filter((row) => !contacted.has(row.id))
      .map((row) => {
        const turns = turnsBySession.get(row.id) ?? [];
        const last = turns[turns.length - 1];
        return last ? normalizeQuestion(last.question) : "(no turns)";
      }),
  );

  const topQuestions = countBy(
    input.turns.map((row) => normalizeQuestion(row.question)),
  );

  const stats = {
    sessions: input.sessions.length,
    turns: input.turns.length,
    avgTurnsPerSession: Number(avgTurns.toFixed(2)),
    callbackSubmits: callbackSessions.size,
    bookACallClicks: bookClicks.size,
    contactedSessions: contacted.size,
    contactRate:
      input.sessions.length === 0
        ? 0
        : Number((contacted.size / input.sessions.length).toFixed(3)),
    dropOff,
    topQuestions,
  };

  const since = input.since.toISOString().slice(0, 10);
  const until = input.until.toISOString().slice(0, 10);
  const markdown = [
    `# Ask a Question weekly report`,
    ``,
    `${since} to ${until}. ${stats.sessions} sessions, ${stats.turns} turns.`,
    ``,
    `- Average turns per session: ${stats.avgTurnsPerSession}`,
    `- Callback submits: ${stats.callbackSubmits}`,
    `- Book a call clicks: ${stats.bookACallClicks}`,
    `- Contacted sessions: ${stats.contactedSessions} (rate ${stats.contactRate})`,
    ``,
    `## Drop-off (last question, sessions with no callback or Book a call click)`,
    ``,
    ...stats.dropOff.slice(0, 25).map((row) => `- ${row.count} · ${row.label}`),
    ``,
    `## Top questions`,
    ``,
    ...stats.topQuestions.slice(0, 25).map((row) => `- ${row.count} · ${row.label}`),
    ``,
  ].join("\n");

  const csvLines = [
    "session_id,turns,callback_submitted,book_a_call_click,contacted,last_question",
    ...input.sessions.map((session) => {
      const turns = turnsBySession.get(session.id) ?? [];
      const last = turns[turns.length - 1]?.question.replace(/"/g, '""') ?? "";
      const clicked = bookClicks.has(session.id) ? "1" : "0";
      const contactedRow = contacted.has(session.id) ? "1" : "0";
      return `${session.id},${turns.length},${session.callbackSubmitted ? "1" : "0"},${clicked},${contactedRow},"${last}"`;
    }),
  ];

  return {
    stats,
    markdown,
    csv: csvLines.join("\n"),
    sessionIds: [...sessionIds],
  };
}
