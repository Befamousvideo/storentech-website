import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rate-limit";

const logChatTurn = vi.fn();

vi.mock("@/lib/chat/log-session", () => ({
  logChatTurn: (...args: unknown[]) => logChatTurn(...args),
  scheduleChatLog: (task: () => Promise<unknown>) => {
    void Promise.resolve(task()).catch(() => {});
  },
}));

const sessionId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";

describe("POST /api/voice/turn", () => {
  beforeEach(() => {
    resetRateLimit();
    logChatTurn.mockReset();
    logChatTurn.mockResolvedValue({ stored: true });
    process.env.VOICE_CHAT_ENABLED = "true";
    process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY = "pk_test";
    process.env.VAPI_WEBSITE_ASSISTANT_ID = "asst_website";
    process.env.VAPI_PRIVATE_API_KEY = "sk_test";
    process.env.VAPI_ORG_ID = "11111111-1111-4111-8111-111111111111";
  });

  afterEach(() => {
    resetRateLimit();
    delete process.env.VOICE_CHAT_ENABLED;
    delete process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    delete process.env.VAPI_WEBSITE_ASSISTANT_ID;
    delete process.env.VAPI_PRIVATE_API_KEY;
    delete process.env.VAPI_ORG_ID;
  });

  it("stores voice turns on the same session path", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/voice/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          pagePath: "/",
          turnIndex: 2,
          question: "missed calls after hours",
          answer: "That is a common leak.",
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(logChatTurn).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId,
        turnIndex: 2,
        question: "missed calls after hours",
        answer: "That is a common leak.",
        mode: "voice",
      }),
    );
  });
});
