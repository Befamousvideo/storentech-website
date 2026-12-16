import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rate-limit";

const verifyTurnstile = vi.fn();
const logChatEvent = vi.fn();
const inspectVoiceCaps = vi.fn();
const recordVoiceCaps = vi.fn();

vi.mock("@/lib/turnstile", () => ({
  verifyTurnstile: (...args: unknown[]) => verifyTurnstile(...args),
}));

vi.mock("@/lib/chat/log-session", () => ({
  logChatEvent: (...args: unknown[]) => logChatEvent(...args),
  scheduleChatLog: (task: () => Promise<unknown>) => {
    void Promise.resolve(task()).catch(() => {});
  },
}));

vi.mock("@/lib/voice-chat/caps", () => ({
  inspectVoiceCaps: (...args: unknown[]) => inspectVoiceCaps(...args),
  recordVoiceCaps: (...args: unknown[]) => recordVoiceCaps(...args),
}));

const visitorId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const sessionId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

describe("voice session route", () => {
  beforeEach(() => {
    resetRateLimit();
    verifyTurnstile.mockReset();
    logChatEvent.mockReset();
    inspectVoiceCaps.mockReset();
    recordVoiceCaps.mockReset();
    verifyTurnstile.mockResolvedValue({ ok: true, skipped: false });
    inspectVoiceCaps.mockResolvedValue({ ok: true });
    logChatEvent.mockResolvedValue({ stored: true });
    process.env.VOICE_CHAT_ENABLED = "true";
    process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY = "pk_test";
    process.env.VAPI_WEBSITE_ASSISTANT_ID = "asst_website";
    delete process.env.VOICE_MAX_SECONDS;
  });

  afterEach(() => {
    resetRateLimit();
    delete process.env.VOICE_CHAT_ENABLED;
    delete process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    delete process.env.VAPI_WEBSITE_ASSISTANT_ID;
    delete process.env.VOICE_MAX_SECONDS;
    delete process.env.VAPI_PRIVATE_API_KEY;
    delete process.env.VAPI_PRIVATE_KEY;
    delete process.env.VAPI_ORG_ID;
  });

  it("GET reports disabled when the flag is missing", async () => {
    delete process.env.VOICE_CHAT_ENABLED;
    const { GET } = await import("./route");
    const response = await GET();
    expect(await response.json()).toMatchObject({ ok: true, enabled: false, maxSeconds: 300 });
  });

  it("POST approves a session after Turnstile and logs voice_session", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/voice/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.9" },
        body: JSON.stringify({
          visitorId,
          sessionId,
          pagePath: "/",
          turnstileToken: "token",
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      enabled: true,
      maxSeconds: 300,
      assistantId: "asst_website",
    });
    expect(verifyTurnstile).toHaveBeenCalled();
    expect(recordVoiceCaps).toHaveBeenCalledWith({
      ip: "203.0.113.9",
      visitorId,
    });
    expect(logChatEvent).toHaveBeenCalledWith(sessionId, "voice_session", "/");
  });

  it("POST falls back when a cap is hit", async () => {
    inspectVoiceCaps.mockResolvedValue({ ok: false, reason: "visitor" });
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/voice/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          sessionId,
          turnstileToken: "token",
        }),
      }),
    );
    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({ ok: false, error: "cap", reason: "visitor" });
    expect(recordVoiceCaps).not.toHaveBeenCalled();
  });

  it("POST rejects a failed Turnstile token", async () => {
    verifyTurnstile.mockResolvedValue({ ok: false, skipped: false });
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/voice/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          sessionId,
          turnstileToken: "bad",
        }),
      }),
    );
    expect(response.status).toBe(400);
  });

  it("POST returns a public JWT and a transient website assistant when JWT creds are set", async () => {
    process.env.VAPI_PRIVATE_API_KEY = "sk_test";
    process.env.VAPI_ORG_ID = "11111111-1111-4111-8111-111111111111";
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/voice/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.9" },
        body: JSON.stringify({
          visitorId,
          sessionId,
          pagePath: "/",
          turnstileToken: "token",
        }),
      }),
    );
    expect(response.status).toBe(200);
    const payload = (await response.json()) as {
      jwt?: string;
      assistant?: { voice?: { model?: string }; tools?: unknown[]; artifactPlan?: { recordingEnabled?: boolean } };
    };
    expect(payload.jwt?.split(".")).toHaveLength(3);
    expect(payload.assistant?.voice?.model).toBe("eleven_v4_turbo");
    expect(payload.assistant?.tools).toEqual([]);
    expect(payload.assistant?.artifactPlan?.recordingEnabled).toBe(false);
  });
});
