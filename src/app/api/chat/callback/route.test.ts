import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CALLBACK_CONFIRMATION } from "@/lib/chat/callback";
import { resetRateLimit } from "@/lib/rate-limit";

const verifyTurnstile = vi.fn();
const upsertHubSpotCallbackLead = vi.fn();
const sendCallbackLeadEmail = vi.fn();
const loadSessionTranscript = vi.fn();
const logChatEvent = vi.fn();
const markCallbackSubmitted = vi.fn();
const storeCallbackConsent = vi.fn();

vi.mock("@/lib/turnstile", () => ({
  verifyTurnstile: (...args: unknown[]) => verifyTurnstile(...args),
}));

vi.mock("@/lib/chat/hubspot-callback", () => ({
  upsertHubSpotCallbackLead: (...args: unknown[]) => upsertHubSpotCallbackLead(...args),
}));

vi.mock("@/lib/chat/email-callback", () => ({
  sendCallbackLeadEmail: (...args: unknown[]) => sendCallbackLeadEmail(...args),
}));

vi.mock("@/lib/chat/consent-store", () => ({
  storeCallbackConsent: (...args: unknown[]) => storeCallbackConsent(...args),
  buildConsentRecord: () => ({
    consentAt: "2026-12-16T00:00:00.000Z",
    consentTextVersion: "callback-consent-2026-12-v1",
    consentCallsTexts: false,
    consentText: "shown",
  }),
}));

vi.mock("@/lib/chat/log-session", () => ({
  loadSessionTranscript: (...args: unknown[]) => loadSessionTranscript(...args),
  logChatEvent: (...args: unknown[]) => logChatEvent(...args),
  markCallbackSubmitted: (...args: unknown[]) => markCallbackSubmitted(...args),
  scheduleChatLog: (task: () => Promise<unknown>) => {
    void Promise.resolve(task()).catch(() => {});
  },
}));

function post(body: unknown, headers?: HeadersInit) {
  return new Request("http://localhost/api/chat/callback", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

const valid = {
  name: "Ada Lovelace",
  phone: "7145550100",
  email: "ada@example.com",
  company: "Orange Machine",
  bestTime: "Tuesday after 2pm",
  conversationSummary: "Visitor: I own a mfg company in LA",
  turnstileToken: "token",
};

describe("POST /api/chat/callback", () => {
  beforeEach(() => {
    resetRateLimit();
    verifyTurnstile.mockReset();
    upsertHubSpotCallbackLead.mockReset();
    sendCallbackLeadEmail.mockReset();
    loadSessionTranscript.mockReset();
    logChatEvent.mockReset();
    markCallbackSubmitted.mockReset();
    storeCallbackConsent.mockReset();
    storeCallbackConsent.mockResolvedValue({ stored: true, version: "callback-consent-2026-12-v1" });
    loadSessionTranscript.mockResolvedValue(null);
    logChatEvent.mockResolvedValue({ stored: true });
    markCallbackSubmitted.mockResolvedValue(undefined);
    verifyTurnstile.mockResolvedValue({ ok: true, skipped: false });
    upsertHubSpotCallbackLead.mockResolvedValue({
      ok: true,
      skipped: false,
      noteOk: true,
    });
    sendCallbackLeadEmail.mockResolvedValue({ ok: true, skipped: false });
  });

  afterEach(() => {
    resetRateLimit();
  });

  it("rejects missing fields, bad email, and bad phone", async () => {
    const { POST } = await import("./route");
    const missing = await POST(post({ name: "Ada" }));
    expect(missing.status).toBe(400);
    expect(await missing.json()).toMatchObject({ ok: false });

    const badEmail = await POST(post({ ...valid, email: "not-an-email" }));
    expect(badEmail.status).toBe(400);
    expect(await badEmail.json()).toMatchObject({
      ok: false,
      error: "Enter a valid email.",
    });

    const badPhone = await POST(post({ ...valid, phone: "123" }));
    expect(badPhone.status).toBe(400);
    expect(await badPhone.json()).toMatchObject({
      ok: false,
      error: "Enter a valid phone number.",
    });
    expect(upsertHubSpotCallbackLead).not.toHaveBeenCalled();
  });

  it("rejects a Turnstile failure", async () => {
    verifyTurnstile.mockResolvedValue({ ok: false, skipped: false });
    const { POST } = await import("./route");
    const response = await POST(post(valid));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      ok: false,
      error: "Could not verify this submission.",
    });
    expect(verifyTurnstile).toHaveBeenCalledWith(
      expect.objectContaining({ requireInProduction: true }),
    );
    expect(upsertHubSpotCallbackLead).not.toHaveBeenCalled();
    expect(sendCallbackLeadEmail).not.toHaveBeenCalled();
  });

  it("returns success on honeypot without sending the lead", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      post({ ...valid, company_website: "https://spam.example" }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      text: CALLBACK_CONFIRMATION,
    });
    expect(upsertHubSpotCallbackLead).not.toHaveBeenCalled();
    expect(sendCallbackLeadEmail).not.toHaveBeenCalled();
  });

  it("does not echo contact info and still emails if HubSpot fails", async () => {
    upsertHubSpotCallbackLead.mockResolvedValue({
      ok: false,
      skipped: false,
      noteOk: false,
    });
    const { POST } = await import("./route");
    const response = await POST(post(valid));
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload).toEqual({ ok: true, text: CALLBACK_CONFIRMATION });
    expect(JSON.stringify(payload)).not.toContain(valid.email);
    expect(JSON.stringify(payload)).not.toContain(valid.phone);
    expect(JSON.stringify(payload)).not.toContain(valid.name);
    expect(sendCallbackLeadEmail).toHaveBeenCalledTimes(1);
  });

  it("still writes HubSpot if email fails", async () => {
    sendCallbackLeadEmail.mockResolvedValue({ ok: false, skipped: false });
    const { POST } = await import("./route");
    const response = await POST(post(valid));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      text: CALLBACK_CONFIRMATION,
    });
    expect(upsertHubSpotCallbackLead).toHaveBeenCalledTimes(1);
  });

  it("attaches the saved transcript to HubSpot and email and does not echo it", async () => {
    const transcript =
      "Visitor: I own a mfg company in LA\nAssistant: Roughly how many people are on the team?";
    loadSessionTranscript.mockResolvedValue(transcript);
    const { POST } = await import("./route");
    const response = await POST(
      post({
        ...valid,
        sessionId: "44444444-4444-4444-8444-444444444444",
        conversationSummary: "short client summary",
      }),
    );
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload).toEqual({ ok: true, text: CALLBACK_CONFIRMATION });
    expect(JSON.stringify(payload)).not.toContain(valid.email);
    expect(JSON.stringify(payload)).not.toContain(transcript);
    expect(sendCallbackLeadEmail).toHaveBeenCalledWith(
      expect.objectContaining({ summary: transcript }),
    );
    expect(upsertHubSpotCallbackLead).toHaveBeenCalledWith(
      expect.objectContaining({ summary: transcript }),
    );
  });

  it("logs an alert and still proceeds when the consent write fails", async () => {
    storeCallbackConsent.mockResolvedValue({ stored: false, reason: "query_fail" });
    const logs: string[] = [];
    const spy = vi.spyOn(console, "info").mockImplementation((message?: unknown) => {
      logs.push(String(message ?? ""));
    });
    const { POST } = await import("./route");
    const response = await POST(post(valid));
    spy.mockRestore();
    expect(response.status).toBe(200);
    expect(upsertHubSpotCallbackLead).toHaveBeenCalled();
    expect(sendCallbackLeadEmail).toHaveBeenCalled();
    expect(logs.some((row) => row.includes("callback_consent_store_failed"))).toBe(true);
    expect(logs.some((row) => row.includes('"alert":true'))).toBe(true);
  });

  it("awaits the consent write with page_path before responding", async () => {
    const { POST } = await import("./route");
    const response = await POST(
      post({
        ...valid,
        pagePath: "/work",
      }),
    );
    expect(response.status).toBe(200);
    expect(storeCallbackConsent).toHaveBeenCalledTimes(1);
    expect(storeCallbackConsent).toHaveBeenCalledWith(
      expect.objectContaining({
        email: valid.email,
        pagePath: "/work",
      }),
    );
  });

  it("returns 502 when both channels fail", async () => {
    upsertHubSpotCallbackLead.mockResolvedValue({
      ok: false,
      skipped: true,
      noteOk: false,
    });
    sendCallbackLeadEmail.mockResolvedValue({ ok: false, skipped: true });
    const { POST } = await import("./route");
    const response = await POST(post(valid));
    expect(response.status).toBe(502);
    const payload = await response.json();
    expect(payload.ok).toBe(false);
    expect(JSON.stringify(payload)).not.toContain(valid.email);
  });
});
