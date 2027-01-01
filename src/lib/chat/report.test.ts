import { describe, expect, it } from "vitest";
import { buildChatReport } from "@/lib/chat/report";

describe("chat weekly report", () => {
  it("aggregates sessions, drop-off, contact rate, and top questions", () => {
    const report = buildChatReport({
      since: new Date("2026-12-08T00:00:00.000Z"),
      until: new Date("2026-12-15T00:00:00.000Z"),
      sessions: [
        { id: "a", callbackSubmitted: true, createdAt: "2026-12-10T00:00:00.000Z" },
        { id: "b", callbackSubmitted: false, createdAt: "2026-12-11T00:00:00.000Z" },
        { id: "c", callbackSubmitted: false, createdAt: "2026-12-12T00:00:00.000Z" },
      ],
      turns: [
        {
          sessionId: "a",
          turnIndex: 1,
          question: "I own a mfg company in LA",
          mode: "ai",
          createdAt: "2026-12-10T00:00:01.000Z",
        },
        {
          sessionId: "a",
          turnIndex: 2,
          question: "About 40 people. RFQs sit in email.",
          mode: "ai",
          createdAt: "2026-12-10T00:00:20.000Z",
        },
        {
          sessionId: "b",
          turnIndex: 1,
          question: "can you help a law firm?",
          mode: "matched",
          createdAt: "2026-12-11T00:00:01.000Z",
        },
        {
          sessionId: "c",
          turnIndex: 1,
          question: "can you help a law firm?",
          mode: "matched",
          createdAt: "2026-12-12T00:00:01.000Z",
        },
      ],
      events: [
        {
          sessionId: "b",
          eventType: "book_a_call_click",
          createdAt: "2026-12-11T00:00:10.000Z",
        },
      ],
    });

    expect(report.stats.sessions).toBe(3);
    expect(report.stats.turns).toBe(4);
    expect(report.stats.avgTurnsPerSession).toBeCloseTo(4 / 3, 2);
    expect(report.stats.callbackSubmits).toBe(1);
    expect(report.stats.bookACallClicks).toBe(1);
    expect(report.stats.contactedSessions).toBe(2);
    expect(report.stats.contactRate).toBeCloseTo(2 / 3, 3);
    expect(report.stats.dropOff[0]).toEqual({
      label: "can you help a law firm?",
      count: 1,
    });
    expect(report.stats.topQuestions[0]).toEqual({
      label: "can you help a law firm?",
      count: 2,
    });
    expect(report.markdown).toMatch(/Contacted sessions: 2/);
    expect(report.csv).toMatch(/session_id,turns,callback_submitted/);
    expect(report.csv).toMatch(/^a,2,1,0,1,/m);
    expect(report.csv).toMatch(/^c,1,0,0,0,/m);
  });
});
