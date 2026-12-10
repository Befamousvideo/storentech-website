import { describe, expect, it } from "vitest";
import { BOOKING_CTA_HREF } from "@/lib/site";
import {
  RESTAURANTS_CALL_DISPLAY,
  RESTAURANTS_CALL_NUMBER_ENV,
  RESTAURANTS_TEL_HREF,
  restaurantsBookingHref,
  restaurantsCallLabel,
  restaurantsCallNumber,
  restaurantsTelHref,
} from "@/lib/restaurants-call";

describe("restaurants call and booking config", () => {
  it("defaults the phone to the published operator line without an env var", () => {
    expect(RESTAURANTS_CALL_NUMBER_ENV).toBe(
      "NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER",
    );
    expect(restaurantsCallNumber(undefined)).toBe(RESTAURANTS_CALL_DISPLAY);
    expect(restaurantsCallNumber("  ")).toBe(RESTAURANTS_CALL_DISPLAY);
    expect(RESTAURANTS_CALL_DISPLAY).toBe("(714) 613-8557");
    expect(restaurantsCallLabel()).toBe("Call (714) 613-8557");
    expect(restaurantsTelHref()).toBe("tel:+17146138557");
    expect(restaurantsTelHref()).toBe(RESTAURANTS_TEL_HREF);
  });

  it("builds tel: from an override so a tracking number still works", () => {
    expect(restaurantsCallNumber("+1 (555) 010-0199")).toBe("+1 (555) 010-0199");
    expect(restaurantsTelHref("+1 (555) 010-0199")).toBe("tel:+15550100199");
    expect(restaurantsCallLabel("+1 (555) 010-0199")).toBe(
      "Call +1 (555) 010-0199",
    );
  });

  it("defaults booking to the published Workspace calendar URL", () => {
    expect(restaurantsBookingHref(undefined)).toBe(BOOKING_CTA_HREF);
    expect(restaurantsBookingHref("  ")).toBe(BOOKING_CTA_HREF);
    expect(BOOKING_CTA_HREF).toBe(
      "https://calendar.app.google/7KkoctujrZtnzhjU7",
    );
    expect(
      restaurantsBookingHref("https://calendar.app.google/custom"),
    ).toBe("https://calendar.app.google/custom");
  });
});
