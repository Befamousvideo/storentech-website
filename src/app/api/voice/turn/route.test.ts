import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAT_MAX_TURNS } from "@/lib/chat/guardrails";
import { resetRateLimit } from "@/lib/rate-limit";
import { signVoiceTurnToken } from "@/lib/voice-chat/turn-token";

const logChatTurn = vi.fn();

vi.mock("@/lib/chat/log-session", () => ({
  logChatTurn: (...args: unknown[]) => logChatTurn(...args),
  scheduleChatLog: (task: () => Promise<unknown>) => {
    void Promise.resolve(task()).catch(() => {});
  },
}));

const sessionId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const otherId = "ffffffff-ffff-4fff-8fff-ffffffffffff";

function turnRequest(body: Record<string, unknown>) {
  return new Request("http://localhost/api/voice/turn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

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
    process.env.VOICE_TURN_SECRET = "voice-turn-test-secret";
  });

  afterEach(() => {
    resetRateLimit();
    delete process.env.VOICE_CHAT_ENABLED;
    delete process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    delete process.env.VAPI_WEBSITE_ASSISTANT_ID;
    delete process.env.VAPI_PRIVATE_API_KEY;
    delete process.env.VAPI_ORG_ID;
    delete process.env.VOICE_TURN_SECRET;
    delete process.env.CRON_SECRET;
  });

  it("stores voice turns when the session token is valid", async () => {
    const { POST } = await import("./route");
    const turnToken = signVoiceTurnToken(sessionId);
    const response = await POST(
      turnRequest({
        sessionId,
        pagePath: "/",
        turnToken,
        turnIndex: 2,
        question: "What is an AI Opportunity Map?",
        answer:
          "Feel free to ask. JobBOSS is useful context. Each Map includes an Automation ROI Analysis.",
      }),
    );
    expect(response.status).toBe(200);
    expect(logChatTurn).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId,
        turnIndex: 2,
        question: "What is an AI Opportunity Map?",
        mode: "voice",
      }),
    );
    const stored = logChatTurn.mock.calls[0]?.[0] as { answer?: string };
    expect(stored.answer).not.toMatch(/useful context/i);
    expect(stored.answer).not.toMatch(/feel free/i);
    expect(stored.answer).not.toMatch(/\bROI\b/);
    expect(stored.answer).toMatch(/return-on-investment analysis/i);
    expect(stored.answer).not.toMatch(/\bay,? eye\b/i);
  });

  it("rejects missing, expired, mismatched, and forged tokens with 401", async () => {
    const { POST } = await import("./route");
    const missing = await POST(
      turnRequest({
        sessionId,
        turnIndex: 1,
        question: "q",
        answer: "a",
      }),
    );
    expect(missing.status).toBe(401);
    expect(logChatTurn).not.toHaveBeenCalled();

    const expiredToken = signVoiceTurnToken(sessionId, process.env, Date.now() - 421_000);
    const expired = await POST(
      turnRequest({
        sessionId,
        turnToken: expiredToken,
        turnIndex: 1,
        question: "q",
        answer: "a",
      }),
    );
    expect(expired.status).toBe(401);

    const otherToken = signVoiceTurnToken(otherId);
    const mismatched = await POST(
      turnRequest({
        sessionId,
        turnToken: otherToken,
        turnIndex: 1,
        question: "q",
        answer: "a",
      }),
    );
    expect(mismatched.status).toBe(401);

    const forged = await POST(
      turnRequest({
        sessionId,
        turnToken: `${sessionId}.9999999999.not-a-mac`,
        turnIndex: 1,
        question: "q",
        answer: "a",
      }),
    );
    expect(forged.status).toBe(401);
    expect(logChatTurn).not.toHaveBeenCalled();
  });

  it("applies the per-session turn cap", async () => {
    const { POST } = await import("./route");
    const turnToken = signVoiceTurnToken(sessionId);
    for (let i = 0; i < CHAT_MAX_TURNS; i += 1) {
      const response = await POST(
        turnRequest({
          sessionId,
          turnToken,
          turnIndex: i,
          question: `q${i}`,
          answer: `a${i}`,
        }),
      );
      expect(response.status).toBe(200);
    }
    const capped = await POST(
      turnRequest({
        sessionId,
        turnToken,
        turnIndex: CHAT_MAX_TURNS,
        question: "too many",
        answer: "no",
      }),
    );
    expect(capped.status).toBe(429);
    expect(logChatTurn).toHaveBeenCalledTimes(CHAT_MAX_TURNS);

    resetRateLimit();
    const overIndex = await POST(
      turnRequest({
        sessionId,
        turnToken,
        turnIndex: CHAT_MAX_TURNS + 1,
        question: "q",
        answer: "a",
      }),
    );
    expect(overIndex.status).toBe(429);
  });
});
