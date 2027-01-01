import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rate-limit";

const logChatTurn = vi.fn();

vi.mock("@/lib/chat/log-session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/chat/log-session")>();
  return {
    ...actual,
    logChatTurn: (...args: unknown[]) => logChatTurn(...args),
  };
});

const SESSION = "22222222-2222-4222-8222-222222222222";

function post(body: unknown, headers?: HeadersInit) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("chat handler session logging", () => {
  beforeEach(() => {
    logChatTurn.mockReset();
    logChatTurn.mockResolvedValue({ stored: true });
    resetRateLimit();
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "");
    vi.stubEnv("AI_CHAT_ENABLED", "false");
  });

  afterEach(() => {
    resetRateLimit();
    vi.unstubAllEnvs();
  });

  it("logs turn fields without an IP when a session id is sent", async () => {
    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(
      post(
        {
          messages: [{ role: "user", content: "What is an AI Opportunity Map?" }],
          sessionId: SESSION,
          pagePath: "/",
          referrer: "https://example.com/",
          utm: { source: "newsletter" },
        },
        { "x-forwarded-for": "203.0.113.9" },
      ),
    );
    expect(response.status).toBe(200);
    expect(logChatTurn).toHaveBeenCalledTimes(1);
    const payload = logChatTurn.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(payload.sessionId).toBe(SESSION);
    expect(payload.question).toBe("What is an AI Opportunity Map?");
    expect(typeof payload.answer).toBe("string");
    expect(payload.mode).toBe("matched");
    expect(payload.pagePath).toBe("/");
    expect(payload.utmSource).toBe("newsletter");
    expect(payload).not.toHaveProperty("ip");
    expect(JSON.stringify(payload)).not.toContain("203.0.113.9");
    const logged = JSON.stringify(payload);
    expect(logged).not.toMatch(/vck_/i);
    expect(logged).not.toMatch(/AI_GATEWAY_API_KEY/i);
    expect(logged).not.toMatch(/VERCEL_OIDC_TOKEN/i);
  });

  it("still answers when logging throws", async () => {
    logChatTurn.mockRejectedValue(new Error("supabase down"));
    const { POST } = await import("@/app/api/chat/route");
    const response = await POST(
      post({
        messages: [{ role: "user", content: "What is an AI Opportunity Map?" }],
        sessionId: SESSION,
      }),
    );
    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.ok).toBe(true);
    expect(payload.text).toMatch(/AI Opportunity Map/i);
  });
});
