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
    process.env.VAPI_PRIVATE_API_KEY = "sk_test";
    process.env.VAPI_ORG_ID = "11111111-1111-4111-8111-111111111111";
    process.env.VOICE_TURN_SECRET = "voice-turn-test-secret";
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
    delete process.env.VOICE_TURN_SECRET;
    delete process.env.CRON_SECRET;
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
    const payload = (await response.json()) as {
      jwt?: string;
      turnToken?: string;
      assistantId?: string;
      assistant?: { tools?: unknown[]; model?: { provider?: string; url?: string } };
    };
    expect(payload.jwt?.split(".")).toHaveLength(3);
    expect(payload.turnToken?.split(".")).toHaveLength(3);
    expect(payload.turnToken?.startsWith(`${sessionId}.`)).toBe(true);
    expect(payload.assistantId).toBeUndefined();
    expect(payload.assistant?.tools).toEqual([]);
    expect(payload.assistant?.model?.provider).toBe("custom-llm");
    expect(payload.assistant?.model?.url).toMatch(/\/api\/voice\/llm/);
    expect(payload.assistant?.model?.url).not.toContain(sessionId);
    expect(payload.assistant?.model?.url).not.toMatch(/turnToken=/);
    expect(verifyTurnstile).toHaveBeenCalledWith(
      expect.objectContaining({ requireInProduction: true }),
    );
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

  it("POST fails closed when the turn-token secret is missing", async () => {
    delete process.env.VOICE_TURN_SECRET;
    delete process.env.CRON_SECRET;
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
    expect(response.status).toBe(503);
    expect(recordVoiceCaps).not.toHaveBeenCalled();
  });

  it("POST fails closed when JWT credentials are missing", async () => {
    delete process.env.VAPI_PRIVATE_API_KEY;
    delete process.env.VAPI_PRIVATE_KEY;
    delete process.env.VAPI_ORG_ID;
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
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      ok: false,
      enabled: false,
      error: "Voice chat is not configured.",
    });
    expect(recordVoiceCaps).not.toHaveBeenCalled();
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
      turnToken?: string;
      assistantId?: string;
      assistant?: {
        voice?: {
          model?: string;
          chunkPlan?: { formatPlan?: { enabled?: boolean; replacements?: unknown[] } };
        };
        tools?: unknown[];
        artifactPlan?: { recordingEnabled?: boolean };
        model?: { provider?: string; url?: string };
      };
    };
    expect(payload.jwt?.split(".")).toHaveLength(3);
    expect(payload.turnToken?.startsWith(`${sessionId}.`)).toBe(true);
    expect(payload.assistantId).toBeUndefined();
    expect(payload.assistant?.voice?.model).toBe("eleven_v4_turbo");
    expect(payload.assistant?.voice?.chunkPlan?.formatPlan?.enabled).toBe(true);
    expect(payload.assistant?.voice?.chunkPlan?.formatPlan?.replacements).toEqual(
      expect.arrayContaining([expect.objectContaining({ regex: "\\bAI\\b", value: "ay, eye" })]),
    );
    expect(payload.assistant?.tools).toEqual([]);
    expect(payload.assistant?.artifactPlan?.recordingEnabled).toBe(false);
    expect(payload.assistant?.model?.provider).toBe("custom-llm");
    expect(payload.assistant?.model?.url).toMatch(/\/api\/voice\/llm/);
    expect(payload.assistant?.model?.url).not.toMatch(/turnToken=/);
    expect(payload.assistant?.model?.url).not.toMatch(/sessionId=/);
  });
});
