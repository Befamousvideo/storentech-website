import { afterEach, describe, expect, it, vi } from "vitest";

function post(body: unknown) {
  return new Request("http://localhost/api/inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  company: "Orange Kitchen",
  broken: "Tickets drop between shifts.",
  page: "restaurants",
  utm_source: "einpresswire",
  utm_medium: "press_release",
  utm_campaign: "restaurant_shift_handoff",
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("POST /api/inquiry", () => {
  it("accepts UTM fields and forwards them to the webhook", async () => {
    vi.stubEnv("INQUIRY_WEBHOOK_URL", "https://example.com/hook");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("./route");

    const response = await POST(post(valid));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(
      (fetchMock.mock.calls[0]?.[1] as { body: string }).body,
    ) as Record<string, string>;
    expect(payload).toMatchObject({
      source: "storentech-website",
      name: valid.name,
      page: "restaurants",
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
    });
  });
});
