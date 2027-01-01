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

describe("chat transcript purge", () => {
  beforeEach(() => {
    query.mockReset();
    query.mockResolvedValue([{ id: "11111111-1111-4111-8111-111111111111" }]);
    resetSqlCache();
    delete process.env.CHAT_PURGE_ENABLED;
    delete process.env.CHAT_TRANSCRIPT_RETENTION_DAYS;
  });

  afterEach(() => {
    resetSqlCache();
    delete process.env.CHAT_PURGE_ENABLED;
    delete process.env.CHAT_TRANSCRIPT_RETENTION_DAYS;
  });

  it("does nothing until CHAT_PURGE_ENABLED is true", async () => {
    const { purgeExpiredChatSessions } = await import("./purge");
    const result = await purgeExpiredChatSessions({ ...process.env });
    expect(result).toEqual({ skipped: true, deleted: 0, reason: "disabled" });
    expect(query).not.toHaveBeenCalled();
  });

  it("deletes expired sessions when enabled", async () => {
    process.env.CHAT_PURGE_ENABLED = "true";
    process.env.CHAT_TRANSCRIPT_RETENTION_DAYS = "12";
    const { purgeExpiredChatSessions } = await import("./purge");
    const result = await purgeExpiredChatSessions(process.env);
    expect(result.skipped).toBe(false);
    expect(result.deleted).toBe(1);
    expect(query).toHaveBeenCalledTimes(1);
    expect(String(query.mock.calls[0]?.[0])).toMatch(/DELETE FROM chat_sessions/);
    expect(query.mock.calls[0]?.[1]).toEqual([12]);
  });
});
