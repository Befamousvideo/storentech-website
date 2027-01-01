import { describe, expect, it } from "vitest";
import { emptyTiming, estimateTokens, formatServerTiming } from "@/lib/chat/timing";

describe("chat timing", () => {
  it("formats Server-Timing without secrets", () => {
    const timing = {
      ...emptyTiming(),
      parseMs: 4,
      promptMs: 1,
      promptChars: 8000,
      promptTokensEst: estimateTokens(8000),
      gatewayMs: 1800,
      gatewayTtftMs: 420,
      retries: 0,
      filterMs: 2,
      totalMs: 1810,
    };
    const header = formatServerTiming(timing);
    expect(header).toContain("parse;dur=4");
    expect(header).toContain("prompt;dur=1;desc=\"chars=8000 tokens=2000\"");
    expect(header).toContain("gateway;dur=1800");
    expect(header).toContain("ttft;dur=420");
    expect(header).toContain("retries;dur=0");
    expect(header).toContain("filter;dur=2");
    expect(header).toContain("total;dur=1810");
    expect(header).not.toMatch(/api[_-]?key|oidc|secret/i);
  });
});
