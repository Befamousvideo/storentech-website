import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rate-limit";
import { signVoiceTurnToken } from "@/lib/voice-chat/turn-token";

const completeWithGateway = vi.fn();

vi.mock("@/lib/chat/gateway", () => ({
  completeWithGateway: (...args: unknown[]) => completeWithGateway(...args),
}));

const sessionId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";

describe("POST /api/voice/llm", () => {
  beforeEach(() => {
    resetRateLimit();
    completeWithGateway.mockReset();
    completeWithGateway.mockResolvedValue(
      "Welcome! Feel free to Book a call if you want to talk it through. What tools do you use?",
    );
    process.env.VOICE_CHAT_ENABLED = "true";
    process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY = "pk_test";
    process.env.VAPI_WEBSITE_ASSISTANT_ID = "asst_website";
    process.env.VAPI_PRIVATE_API_KEY = "sk_test";
    process.env.VAPI_ORG_ID = "11111111-1111-4111-8111-111111111111";
    process.env.VOICE_TURN_SECRET = "voice-turn-test-secret";
    process.env.AI_GATEWAY_API_KEY = "gw-test";
  });

  afterEach(() => {
    resetRateLimit();
    delete process.env.VOICE_CHAT_ENABLED;
    delete process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    delete process.env.VAPI_WEBSITE_ASSISTANT_ID;
    delete process.env.VAPI_PRIVATE_API_KEY;
    delete process.env.VAPI_ORG_ID;
    delete process.env.VOICE_TURN_SECRET;
    delete process.env.AI_GATEWAY_API_KEY;
  });

  it("does not accept a turn token from the query string", async () => {
    const { POST } = await import("./route");
    const turnToken = signVoiceTurnToken(sessionId);
    const response = await POST(
      new Request(
        `http://localhost/api/voice/llm?sessionId=${sessionId}&turnToken=${encodeURIComponent(turnToken ?? "")}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            stream: false,
            messages: [{ role: "user", content: "I own a mfg company." }],
          }),
        },
      ),
    );
    expect(response.status).toBe(401);
    expect(completeWithGateway).not.toHaveBeenCalled();
  });

  it("rejects missing tokens with 401", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/voice/llm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: "I own a mfg company." }],
        }),
      }),
    );
    expect(response.status).toBe(401);
    expect(completeWithGateway).not.toHaveBeenCalled();
  });

  it("returns filtered spoken text so TTS never hears the raw model reply", async () => {
    const { POST } = await import("./route");
    const turnToken = signVoiceTurnToken(sessionId);
    const response = await POST(
      new Request("http://localhost/api/voice/llm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${turnToken}`,
          "x-voice-session-id": sessionId,
        },
        body: JSON.stringify({
          stream: false,
          messages: [{ role: "user", content: "I own a mfg company." }],
        }),
      }),
    );
    expect(response.status).toBe(200);
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const spoken = payload.choices?.[0]?.message?.content ?? "";
    expect(spoken).toMatch(/people or plants/i);
    expect(spoken).not.toMatch(/^Welcome!/i);
    expect(spoken).not.toMatch(/feel free/i);
    expect(spoken).not.toMatch(/\bAI\b/);
  });
});
