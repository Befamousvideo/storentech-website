import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getVercelOidcToken } from "@vercel/oidc";
import { CHAT_BOOK_CTA, CHAT_INTERVIEW_CTA } from "@/lib/chat/public-flag";
import { resetRateLimit } from "@/lib/rate-limit";

const completeWithGateway = vi.fn();
const streamWithGateway = vi.fn();
const REQUEST_CONTEXT = Symbol.for("@vercel/request-context");

vi.mock("@/lib/chat/gateway", () => ({
  completeWithGateway: (...args: unknown[]) => completeWithGateway(...args),
  streamWithGateway: (...args: unknown[]) => streamWithGateway(...args),
}));

vi.mock("@vercel/oidc", () => ({
  getVercelOidcToken: vi.fn(async () => {
    throw new Error("no oidc");
  }),
}));

const getToken = vi.mocked(getVercelOidcToken);

function post(body: unknown, headers?: HeadersInit) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

function freezeRequestContextSymbol() {
  const previous = Object.getOwnPropertyDescriptor(globalThis, REQUEST_CONTEXT);
  Object.defineProperty(globalThis, REQUEST_CONTEXT, {
    configurable: true,
    enumerable: false,
    writable: false,
    value: Object.freeze({
      get: () => Object.freeze({ headers: Object.freeze({}) }),
    }),
  });
  return () => {
    if (previous) Object.defineProperty(globalThis, REQUEST_CONTEXT, previous);
    else Reflect.deleteProperty(globalThis, REQUEST_CONTEXT);
  };
}

describe("POST /api/chat", () => {
  beforeEach(() => {
    completeWithGateway.mockReset();
    streamWithGateway.mockReset();
    getToken.mockReset();
    getToken.mockRejectedValue(new Error("no oidc"));
    resetRateLimit();
  });

  afterEach(() => {
    resetRateLimit();
    vi.unstubAllEnvs();
  });

  it("returns the scripted FAQ when AI chat is not live", async () => {
    vi.stubEnv("AI_CHAT_ENABLED", "false");
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "");
    vi.stubEnv("VERCEL", "");
    const { POST } = await import("./route");
    const response = await POST(
      post({ messages: [{ role: "user", content: "What is an AI Opportunity Map?" }] }),
    );
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.mode).toBe("matched");
    expect(response.headers.get("X-Chat-Mode")).toBe("matched");
    expect(payload.text).toMatch(/time or revenue leaks|comprehensive deep-dive report/);
    expect(payload.text).toContain("AI Opportunity Maps start at $1,000.");
    expect(completeWithGateway).not.toHaveBeenCalled();
  });

  it("uses the x-vercel-oidc-token header as the gateway credential", async () => {
    vi.stubEnv("AI_CHAT_ENABLED", "true");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    completeWithGateway.mockResolvedValue(
      `The AI Opportunity Map is paid. ${CHAT_INTERVIEW_CTA} or ${CHAT_BOOK_CTA}.`,
    );
    const { POST } = await import("./route");
    const response = await POST(
      post(
        { messages: [{ role: "user", content: "What is an AI Opportunity Map?" }] },
        { "x-vercel-oidc-token": "preview-oidc" },
      ),
    );
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.mode).toBe("ai");
    expect(response.headers.get("X-Chat-Mode")).toBe("ai");
    expect(response.headers.get("Server-Timing")).toMatch(/parse;dur=/);
    expect(response.headers.get("Server-Timing")).toMatch(/gateway;dur=/);
    expect(response.headers.get("Server-Timing")).toMatch(/total;dur=/);
    expect(completeWithGateway).toHaveBeenCalledWith(
      expect.objectContaining({ apiKey: "preview-oidc" }),
    );
    expect(getToken).not.toHaveBeenCalled();
    expect(payload.text).not.toContain(CHAT_INTERVIEW_CTA);
    expect(payload.text).toContain(CHAT_BOOK_CTA);
  });

  it("uses the AI Gateway path on preview even without a readable token", async () => {
    vi.stubEnv("AI_CHAT_ENABLED", "true");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    completeWithGateway.mockResolvedValue(
      `The first paid step is an AI Opportunity Map. ${CHAT_BOOK_CTA}.`,
    );
    const { POST } = await import("./route");
    const response = await POST(
      post({ messages: [{ role: "user", content: "What is an AI Opportunity Map?" }] }),
    );
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.mode).toBe("ai");
    expect(response.headers.get("X-Chat-Mode")).toBe("ai");
    expect(completeWithGateway).toHaveBeenCalled();
    expect(payload.text).toContain(CHAT_BOOK_CTA);
  });

  it("falls back to FAQ when the model throws", async () => {
    vi.stubEnv("AI_CHAT_ENABLED", "true");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    completeWithGateway.mockRejectedValue(new Error("gateway down"));
    const { POST } = await import("./route");
    const response = await POST(
      post(
        { messages: [{ role: "user", content: "What is an AI Opportunity Map?" }] },
        { "x-vercel-oidc-token": "preview-oidc" },
      ),
    );
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.mode).toBe("matched");
    expect(payload.text).toMatch(/time or revenue leaks|comprehensive deep-dive report/);
    expect(payload.text).toContain("AI Opportunity Maps start at $1,000.");
  });

  it("does not 500 when the Vercel request-context symbol is read-only", async () => {
    const restore = freezeRequestContextSymbol();
    try {
      expect(() => {
        (globalThis as unknown as Record<symbol, unknown>)[REQUEST_CONTEXT] = {};
      }).toThrow(/read only/i);

      vi.stubEnv("AI_CHAT_ENABLED", "true");
      vi.stubEnv("VERCEL_ENV", "preview");
      vi.stubEnv("AI_GATEWAY_API_KEY", "");
      vi.stubEnv("VERCEL_OIDC_TOKEN", "");
      completeWithGateway.mockResolvedValue(
        `The AI Opportunity Map is paid. ${CHAT_INTERVIEW_CTA} or ${CHAT_BOOK_CTA}.`,
      );
      const { POST } = await import("./route");
      const response = await POST(
        post(
          { messages: [{ role: "user", content: "What is an AI Opportunity Map?" }] },
          { "x-vercel-oidc-token": "preview-oidc" },
        ),
      );
      const payload = await response.json();
      expect(response.status).toBe(200);
      expect(payload.ok).toBe(true);
      expect(payload.mode).toBe("ai");
    } finally {
      restore();
    }
  });

  it("rejects invalid JSON", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
      }),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ ok: false });
  });

  it("streams tokens over SSE when Accept is text/event-stream", async () => {
    vi.stubEnv("AI_CHAT_ENABLED", "true");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    streamWithGateway.mockImplementation(async ({ onDelta }) => {
      onDelta?.("Missed calls leak revenue. ");
      onDelta?.("Book a call.");
      return {
        text: "Missed calls leak revenue. Book a call.",
        ttftMs: 18,
        gatewayMs: 90,
        retries: 0,
      };
    });
    const { POST } = await import("./route");
    const response = await POST(
      post(
        { messages: [{ role: "user", content: "How do missed calls leak revenue?" }] },
        {
          "x-vercel-oidc-token": "preview-oidc",
          Accept: "text/event-stream",
        },
      ),
    );
    expect(response.headers.get("content-type")).toMatch(/text\/event-stream/);
    expect(response.headers.get("Server-Timing")).toMatch(/parse;dur=/);
    const body = await response.text();
    expect(body).toContain('"type":"start"');
    expect(body).toContain('"type":"delta"');
    expect(body).toContain("Missed calls leak revenue.");
    expect(body).toContain('"type":"done"');
    expect(body).toContain(CHAT_BOOK_CTA);
    expect(completeWithGateway).not.toHaveBeenCalled();
    expect(streamWithGateway).toHaveBeenCalled();
  });

  it("replaces a filtered SSE stream with the matched FAQ and does not retry the model", async () => {
    vi.stubEnv("AI_CHAT_ENABLED", "true");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    streamWithGateway.mockImplementation(async ({ onDelta }) => {
      onDelta?.("The map is free. ");
      onDelta?.("This should not be requested. ");
      return {
        text: "The map is free. This should not be requested.",
        ttftMs: 10,
        gatewayMs: 40,
        retries: 0,
      };
    });
    const { POST } = await import("./route");
    const response = await POST(
      post(
        { messages: [{ role: "user", content: "What is an AI Opportunity Map?" }] },
        {
          "x-vercel-oidc-token": "preview-oidc",
          Accept: "text/event-stream",
        },
      ),
    );
    const body = await response.text();
    expect(body).toContain('"type":"replace"');
    expect(body).toContain('"mode":"matched"');
    expect(body).not.toMatch(/\bfree\b/i);
    expect(streamWithGateway).toHaveBeenCalledTimes(1);
  });
});
