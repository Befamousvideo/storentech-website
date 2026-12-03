import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TURNSTILE_ERROR, TURNSTILE_SITEVERIFY_URL } from "@/lib/turnstile";

const ALWAYS_PASS_SECRET = "1x0000000000000000000000000000000AA";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  company: "Analytical Engines",
  broken: "Leads sit in voicemail.",
};

function post(body: unknown, headers?: HeadersInit) {
  return new Request("http://localhost/api/inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("POST /api/inquiry", () => {
  beforeEach(() => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("INQUIRY_WEBHOOK_URL", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("accepts a valid inquiry when the Turnstile secret is unset", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const { POST } = await import("./route");
    const response = await POST(post(valid));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("rejects a missing token when the Turnstile secret is set", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", ALWAYS_PASS_SECRET);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("./route");
    const response = await POST(
      post(valid, { "x-forwarded-for": "203.0.113.10" }),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, error: TURNSTILE_ERROR });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts a valid token and does not send it to the webhook", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", ALWAYS_PASS_SECRET);
    vi.stubEnv("INQUIRY_WEBHOOK_URL", "https://hooks.example.test/inquiry");
    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      const url = String(input);
      if (url === TURNSTILE_SITEVERIFY_URL) {
        return { ok: true, json: async () => ({ success: true }) } as Response;
      }
      return { ok: true, json: async () => ({ ok: true }) } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);

    const { POST } = await import("./route");
    const response = await POST(
      post(
        { ...valid, turnstileToken: "dummy-token" },
        { "x-forwarded-for": "203.0.113.10" },
      ),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const siteverify = fetchMock.mock.calls[0];
    expect(String(siteverify[0])).toBe(TURNSTILE_SITEVERIFY_URL);
    expect(String(siteverify[1]?.body)).toContain("remoteip=203.0.113.10");

    const webhook = fetchMock.mock.calls[1];
    expect(String(webhook[0])).toBe("https://hooks.example.test/inquiry");
    expect(String(webhook[1]?.body)).not.toContain("dummy-token");
    expect(String(webhook[1]?.body)).not.toContain("turnstileToken");
  });
});
