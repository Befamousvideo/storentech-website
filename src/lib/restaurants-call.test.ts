import { describe, expect, it } from "vitest";
import { BOOKING_CTA_HREF } from "@/lib/site";
import {
  RESTAURANTS_BOOKING_HREF_PLACEHOLDER,
  RESTAURANTS_CALL_NUMBER_ENV,
  RESTAURANTS_CALL_NUMBER_PLACEHOLDER,
  restaurantsBookingHref,
  restaurantsCallLabel,
  restaurantsCallNumber,
  restaurantsTelHref,
} from "@/lib/restaurants-call";

describe("restaurants call and booking config", () => {
  it("defaults the phone to a visible placeholder, not a guessed number", () => {
    expect(RESTAURANTS_CALL_NUMBER_ENV).toBe(
      "NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER",
    );
    expect(restaurantsCallNumber(undefined)).toBe(
      RESTAURANTS_CALL_NUMBER_PLACEHOLDER,
    );
    expect(restaurantsCallNumber("  ")).toBe(
      RESTAURANTS_CALL_NUMBER_PLACEHOLDER,
    );
    expect(RESTAURANTS_CALL_NUMBER_PLACEHOLDER).toBe("[PHONE NUMBER]");
    expect(restaurantsCallLabel()).toBe("Call [PHONE NUMBER]");
    expect(restaurantsTelHref()).toBe("tel:[PHONE NUMBER]");
  });

  it("builds tel: from the same constant so a real number starts working", () => {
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
    expect(RESTAURANTS_BOOKING_HREF_PLACEHOLDER).toBe("[BOOKING LINK]");
    expect(
      restaurantsBookingHref("https://calendar.app.google/custom"),
    ).toBe("https://calendar.app.google/custom");
  });
});
