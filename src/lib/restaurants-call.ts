import { BOOKING_CTA_HREF } from "@/lib/site";

/**
 * /restaurants tap-to-call and booking — this page only.
 *
 * Default number is (714) 613-8557 with href tel:+17146138557.
 * Override with NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER (CallRail) when needed.
 *
 * Booking defaults to the published Workspace Google Calendar page.
 * Override with NEXT_PUBLIC_RESTAURANTS_BOOKING_URL.
 */
export const RESTAURANTS_CALL_NUMBER_ENV =
  "NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER" as const;
export const RESTAURANTS_BOOKING_HREF_ENV =
  "NEXT_PUBLIC_RESTAURANTS_BOOKING_URL" as const;

export const RESTAURANTS_CALL_DISPLAY = "(714) 613-8557" as const;
export const RESTAURANTS_TEL_HREF = "tel:+17146138557" as const;

export function restaurantsCallNumber(
  raw: string | undefined = process.env.NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER,
) {
  return raw?.trim() || RESTAURANTS_CALL_DISPLAY;
}

export function restaurantsTelHref(number = restaurantsCallNumber()) {
  const trimmed = number.trim() || RESTAURANTS_CALL_DISPLAY;
  if (trimmed === RESTAURANTS_CALL_DISPLAY) {
    return RESTAURANTS_TEL_HREF;
  }
  const digits = trimmed.replace(/[^\d+]/g, "");
  return `tel:${digits || trimmed}`;
}

export function restaurantsCallLabel(number = restaurantsCallNumber()) {
  return `Call ${number}`;
}

export function restaurantsBookingHref(
  raw: string | undefined = process.env.NEXT_PUBLIC_RESTAURANTS_BOOKING_URL,
) {
  return raw?.trim() || BOOKING_CTA_HREF;
}
