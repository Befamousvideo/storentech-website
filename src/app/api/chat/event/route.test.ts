import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rate-limit";

const logChatEvent = vi.fn();

vi.mock("@/lib/chat/log-session", () => ({
  logChatEvent: (...args: unknown[]) => logChatEvent(...args),
  scheduleChatLog: (task: () => Promise<unknown>) => {
    void task();
  },
}));

describe("POST /api/chat/event", () => {
  beforeEach(() => {
    logChatEvent.mockReset();
    logChatEvent.mockResolvedValue({ stored: true });
    resetRateLimit();
  });

  afterEach(() => {
    resetRateLimit();
  });

  it("accepts a Book a call click and never returns a transcript", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/chat/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "33333333-3333-4333-8333-333333333333",
          eventType: "book_a_call_click",
          pagePath: "/work",
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(logChatEvent).toHaveBeenCalledWith(
      "33333333-3333-4333-8333-333333333333",
      "book_a_call_click",
      "/work",
    );
  });

  it("rejects an invalid session and still exposes no transcript", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/chat/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType: "book_a_call_click", sessionId: "nope" }),
      }),
    );
    expect(response.status).toBe(400);
    const payload = await response.json();
    expect(payload.ok).toBe(false);
    expect(JSON.stringify(payload)).not.toMatch(/Visitor:/);
  });
});
