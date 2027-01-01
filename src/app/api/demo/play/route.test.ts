import { afterEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rate-limit";

function post(body: unknown) {
  return new Request("http://localhost/api/demo/play", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  resetRateLimit();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("POST /api/demo/play", () => {
  it("returns 503 demo unavailable when DEMO_VAPI keys are missing", async () => {
    vi.stubEnv("DEMO_VAPI_PUBLIC_KEY", "");
    vi.stubEnv("DEMO_VAPI_ASSISTANT_ID_HVAC", "");
    const { POST } = await import("./route");
    const response = await POST(post({ slug: "connected-heating" }));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      ok: false,
      error: "demo unavailable",
    });
  });

  it("404s unknown slugs and does not call HubSpot", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("./route");
    const response = await POST(post({ slug: "not-a-company" }));
    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("no-ops HubSpot without HUBSPOT_DEMO_TOKEN and never logs the key", async () => {
    vi.stubEnv("DEMO_VAPI_PUBLIC_KEY", "pk_demo");
    vi.stubEnv("DEMO_VAPI_ASSISTANT_ID_HVAC", "asst_hvac_demo");
    vi.stubEnv("HUBSPOT_DEMO_TOKEN", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("./route");
    const response = await POST(post({ slug: "connected-heating" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      allowed: true,
      recorded: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const source = readFileSync(
      join(process.cwd(), "src/app/api/demo/play/route.ts"),
      "utf8",
    );
    const hubspot = readFileSync(
      join(process.cwd(), "src/lib/demo/hubspot.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/console\.(log|info|debug|error|warn)/);
    expect(hubspot).not.toMatch(/console\.(log|info|debug|error|warn)/);
  });

  it("posts a HubSpot note when HUBSPOT_DEMO_TOKEN is set", async () => {
    vi.stubEnv("DEMO_VAPI_PUBLIC_KEY", "pk_demo");
    vi.stubEnv("DEMO_VAPI_ASSISTANT_ID_HVAC", "asst_hvac_demo");
    vi.stubEnv("HUBSPOT_DEMO_TOKEN", "pat-demo-token");
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).includes("/companies/search")) {
        return {
          ok: true,
          json: async () => ({ results: [{ id: "123" }] }),
        };
      }
      return { ok: true, json: async () => ({ id: "note-1" }) };
    });
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("./route");
    const response = await POST(post({ slug: "connected-heating" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      allowed: true,
      recorded: true,
    });
    const urls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(urls.some((url) => url.includes("api.hubapi.com"))).toBe(true);
    const firstCall = fetchMock.mock.calls[0] as unknown as [
      string,
      { headers?: Record<string, string> },
    ];
    expect(firstCall[1]?.headers?.Authorization).toBe("Bearer pat-demo-token");
  });
});
