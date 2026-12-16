import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetSqlCache } from "@/lib/db";

const query = vi.fn();

vi.mock("@/lib/db", async () => {
  const actual = await vi.importActual<typeof import("@/lib/db")>("@/lib/db");
  return {
    ...actual,
    getSql: () => ({ query }),
  };
});

const sessionId = "11111111-1111-4111-8111-111111111111";

const entry = {
  sessionId,
  pagePath: "/work",
  referrer: "https://google.com/",
  utmSource: "google",
  utmMedium: "cpc",
  utmCampaign: "map",
  utmTerm: null,
  utmContent: null,
  turnIndex: 1,
  question: "I own a mfg company in LA",
  answer: "If this is your shop, I want to understand your situation.",
  mode: "ai",
  ttftMs: 800,
  totalMs: 2400,
};

describe("chat session logging", () => {
  beforeEach(() => {
    query.mockReset();
    query.mockResolvedValue([]);
    resetSqlCache();
  });

  afterEach(() => {
    resetSqlCache();
  });

  it("keeps IP out of the migration SQL", () => {
    const sql = readFileSync(
      join(process.cwd(), "scripts/migrations/002_chat_sessions.sql"),
      "utf8",
    );
    expect(sql).toMatch(/ENABLE ROW LEVEL SECURITY/);
    expect(sql).toMatch(/REVOKE ALL ON TABLE chat_sessions FROM PUBLIC/);
    expect(sql).not.toMatch(/\bip\b/i);
  });

  it("writes session and turn fields and never stores an IP", async () => {
    const { logChatTurn } = await import("./log-session");
    const result = await logChatTurn(entry);
    expect(result.stored).toBe(true);
    expect(query).toHaveBeenCalledTimes(2);
    const sql = query.mock.calls.map((call) => String(call[0])).join("\n");
    expect(sql).toMatch(/INSERT INTO chat_sessions/);
    expect(sql).toMatch(/INSERT INTO chat_turns/);
    expect(sql).not.toMatch(/\bip\b/i);
    expect(sql).not.toMatch(/x-forwarded-for/i);
    const params = query.mock.calls.flatMap((call) => call[1] as unknown[]);
    expect(params).toContain(sessionId);
    expect(params).toContain(entry.question);
    expect(params).toContain(entry.answer);
    expect(params).toContain("ai");
    expect(params).toContain(800);
    expect(params).toContain(2400);
    expect(params).toContain("/work");
    expect(JSON.stringify(params)).not.toMatch(/203\.0\.113/);
    expect(JSON.stringify(params)).not.toContain("x-forwarded-for");
  });

  it("swallows database errors so chat can continue", async () => {
    query.mockRejectedValue(new Error("connection refused"));
    const { logChatTurn } = await import("./log-session");
    await expect(logChatTurn(entry)).resolves.toEqual({
      stored: false,
      reason: "query_fail",
    });
  });

  it("stores a voice turn on the same session path", async () => {
    const { logChatTurn } = await import("./log-session");
    const result = await logChatTurn({ ...entry, mode: "voice", turnIndex: 2 });
    expect(result.stored).toBe(true);
    const params = query.mock.calls.flatMap((call) => call[1] as unknown[]);
    expect(params).toContain("voice");
    expect(params).toContain(2);
  });

  it("formats a transcript without contact fields", async () => {
    const { formatSessionTranscript } = await import("./log-session");
    const text = formatSessionTranscript([
      {
        turn_index: 1,
        question: "I own a mfg company in LA",
        answer: "How many people are on the team?",
        mode: "ai",
        created_at: "2026-12-15T00:00:00.000Z",
      },
    ]);
    expect(text).toContain("Visitor: I own a mfg company in LA");
    expect(text).toContain("Assistant: How many people are on the team?");
    expect(text).not.toMatch(/@/);
  });
});
