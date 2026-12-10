import { afterEach, describe, expect, it } from "vitest";
import {
  attributionFromFormData,
  LEAD_ATTRIBUTION_STORAGE_KEY,
  persistLeadAttribution,
  pickUtm,
  readBrowserLeadAttribution,
  readPersistedLeadAttribution,
  readUtmFromSearchParams,
  withUtmHref,
  withUtmQuery,
} from "@/lib/utm";

afterEach(() => {
  window.sessionStorage.clear();
});

describe("UTM helpers", () => {
  it("reads the five campaign params and ignores other keys", () => {
    expect(
      readUtmFromSearchParams(
        "utm_source=einpresswire&utm_medium=press_release&utm_campaign=restaurant_shift_handoff&utm_term=shift&utm_content=hero&foo=skip",
      ),
    ).toEqual({
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
      utm_term: "shift",
      utm_content: "hero",
    });
  });

  it("appends UTMs onto a path", () => {
    expect(
      withUtmQuery("/contact", {
        utm_source: "einpresswire",
        utm_campaign: "restaurant_shift_handoff",
      }),
    ).toBe(
      "/contact?utm_source=einpresswire&utm_campaign=restaurant_shift_handoff",
    );
    expect(
      withUtmHref("https://calendar.app.google/7KkoctujrZtnzhjU7", {
        utm_source: "einpresswire",
      }),
    ).toBe(
      "https://calendar.app.google/7KkoctujrZtnzhjU7?utm_source=einpresswire",
    );
  });

  it("persists and re-reads attribution from sessionStorage", () => {
    persistLeadAttribution({
      page: "restaurants",
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
    });
    expect(readPersistedLeadAttribution()).toEqual({
      page: "restaurants",
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
    });
    expect(window.sessionStorage.getItem(LEAD_ATTRIBUTION_STORAGE_KEY)).toContain(
      "einpresswire",
    );
  });

  it("lets form fields override the fallback", () => {
    const data = new FormData();
    data.set("utm_source", "einpresswire");
    data.set("page", "restaurants");
    expect(
      attributionFromFormData(data, { utm_source: "other", utm_medium: "cpc" }),
    ).toEqual({
      utm_source: "einpresswire",
      utm_medium: "cpc",
      page: "restaurants",
    });
    expect(
      pickUtm({
        page: "restaurants",
        utm_source: "einpresswire",
      }),
    ).toEqual({ utm_source: "einpresswire" });
  });

  it("prefers the URL over a stored source", () => {
    persistLeadAttribution({ utm_source: "stored" });
    const previous = window.location.href;
    window.history.replaceState(
      {},
      "",
      "/restaurants?utm_source=einpresswire&utm_medium=press_release&utm_campaign=restaurant_shift_handoff",
    );
    expect(readBrowserLeadAttribution()).toMatchObject({
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
    });
    window.history.replaceState({}, "", previous);
  });
});
