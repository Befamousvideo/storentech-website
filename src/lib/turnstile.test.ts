import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  TURNSTILE_ERROR,
  TURNSTILE_SITEVERIFY_URL,
  readTurnstileSecret,
  readTurnstileToken,
  verifyTurnstileToken,
} from "@/lib/turnstile";

/** Cloudflare dummy keys: https://developers.cloudflare.com/turnstile/troubleshooting/testing/ */
const ALWAYS_PASS_SECRET = "1x0000000000000000000000000000000AA";
const ALWAYS_FAIL_SECRET = "2x0000000000000000000000000000000AA";

function jsonResponse(payload: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => payload,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Turnstile helper", () => {
  it("stays server-only", () => {
    const source = readFileSync(join(process.cwd(), "src/lib/turnstile.ts"), "utf8");
    expect(source.startsWith('import "server-only"')).toBe(true);
  });

  it("treats a missing or blank secret as unset", () => {
    expect(readTurnstileSecret({})).toBe("");
    expect(readTurnstileSecret({ TURNSTILE_SECRET_KEY: "   " })).toBe("");
    expect(readTurnstileSecret({ TURNSTILE_SECRET_KEY: ALWAYS_PASS_SECRET })).toBe(
      ALWAYS_PASS_SECRET,
    );
    expect(readTurnstileToken(undefined)).toBe("");
    expect(readTurnstileToken("  token  ")).toBe("token");
  });

  it("skips verification and warns when the secret is unset", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await verifyTurnstileToken({
      token: "",
      remoteip: "203.0.113.10",
      env: {},
    });

    expect(result).toEqual({ ok: true, skipped: true });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "TURNSTILE_SECRET_KEY is unset; skipping Turnstile verification.",
    );
  });

  it("passes when Cloudflare reports success and sends remoteip", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ success: true }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await verifyTurnstileToken({
      token: "dummy-token",
      remoteip: "203.0.113.10",
      env: { TURNSTILE_SECRET_KEY: ALWAYS_PASS_SECRET },
    });

    expect(result).toEqual({ ok: true, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(TURNSTILE_SITEVERIFY_URL);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({
      "Content-Type": "application/x-www-form-urlencoded",
    });
    const body = String(init.body);
    expect(body).toContain(`secret=${ALWAYS_PASS_SECRET}`);
    expect(body).toContain("response=dummy-token");
    expect(body).toContain("remoteip=203.0.113.10");
  });

  it("fails closed on a missing token, an invalid token, or a siteverify error", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ success: false }))
      .mockResolvedValueOnce(jsonResponse({ success: true }, false, 500))
      .mockRejectedValueOnce(new Error("network down"));
    vi.stubGlobal("fetch", fetchMock);

    const missing = await verifyTurnstileToken({
      token: "  ",
      remoteip: "198.51.100.20",
      env: { TURNSTILE_SECRET_KEY: ALWAYS_FAIL_SECRET },
    });
    expect(missing).toEqual({ ok: false, error: TURNSTILE_ERROR });
    expect(fetchMock).not.toHaveBeenCalled();

    const invalid = await verifyTurnstileToken({
      token: "dummy-token",
      remoteip: "198.51.100.20",
      env: { TURNSTILE_SECRET_KEY: ALWAYS_FAIL_SECRET },
    });
    expect(invalid).toEqual({ ok: false, error: TURNSTILE_ERROR });

    const httpError = await verifyTurnstileToken({
      token: "dummy-token",
      env: { TURNSTILE_SECRET_KEY: ALWAYS_PASS_SECRET },
    });
    expect(httpError).toEqual({ ok: false, error: TURNSTILE_ERROR });

    const network = await verifyTurnstileToken({
      token: "dummy-token",
      env: { TURNSTILE_SECRET_KEY: ALWAYS_PASS_SECRET },
    });
    expect(network).toEqual({ ok: false, error: TURNSTILE_ERROR });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
