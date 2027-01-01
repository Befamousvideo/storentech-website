import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rate-limit";

const query = vi.fn();

vi.mock("@/lib/db", () => ({
  getSql: () => ({ query }),
}));

describe("voice session caps", () => {
  beforeEach(() => {
    query.mockReset();
    query.mockResolvedValue([{ count: 0 }]);
    resetRateLimit();
    process.env.VOICE_DAILY_SESSION_CAP = "2";
    process.env.VOICE_VISITOR_DAILY_CAP = "2";
  });

  afterEach(() => {
    resetRateLimit();
    delete process.env.VOICE_DAILY_SESSION_CAP;
    delete process.env.VOICE_VISITOR_DAILY_CAP;
  });

  it("allows two visitor sessions then blocks the third", async () => {
    const { inspectVoiceCaps, recordVoiceCaps } = await import("./caps");
    const visitorId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    expect(await inspectVoiceCaps({ ip: "1.1.1.1", visitorId })).toEqual({ ok: true });
    recordVoiceCaps({ ip: "1.1.1.1", visitorId });
    recordVoiceCaps({ ip: "1.1.1.1", visitorId });
    expect(await inspectVoiceCaps({ ip: "1.1.1.1", visitorId })).toEqual({
      ok: false,
      reason: "visitor",
    });
  });

  it("blocks when the stored global count is at the cap", async () => {
    query.mockResolvedValue([{ count: 2 }]);
    const { inspectVoiceCaps } = await import("./caps");
    expect(
      await inspectVoiceCaps({
        ip: "2.2.2.2",
        visitorId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      }),
    ).toEqual({ ok: false, reason: "global" });
  });
});
