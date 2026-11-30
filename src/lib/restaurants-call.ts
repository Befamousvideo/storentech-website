import { BOOKING_CTA_HREF } from "@/lib/site";

/**
 * /restaurants tap-to-call and booking — this page only.
 *
 * Phone is unconfirmed. Default is the visible placeholder `[PHONE NUMBER]`.
 * Do not reuse Sarah's unpublished number. Override with
 * NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER (CallRail) when it is ready.
 *
 * Booking defaults to the site's published Workspace Google Calendar page
 * so the button works in preview. Override with
 * NEXT_PUBLIC_RESTAURANTS_BOOKING_URL.
 */
export const RESTAURANTS_CALL_NUMBER_ENV =
  "NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER" as const;
export const RESTAURANTS_BOOKING_HREF_ENV =
  "NEXT_PUBLIC_RESTAURANTS_BOOKING_URL" as const;

export const RESTAURANTS_CALL_NUMBER_PLACEHOLDER = "[PHONE NUMBER]" as const;
export const RESTAURANTS_BOOKING_HREF_PLACEHOLDER = "[BOOKING LINK]" as const;

export function restaurantsCallNumber(
  raw: string | undefined = process.env.NEXT_PUBLIC_RESTAURANTS_CALL_NUMBER,
) {
  return raw?.trim() || RESTAURANTS_CALL_NUMBER_PLACEHOLDER;
}

export function restaurantsTelHref(number = restaurantsCallNumber()) {
  const trimmed = number.trim() || RESTAURANTS_CALL_NUMBER_PLACEHOLDER;
  if (trimmed === RESTAURANTS_CALL_NUMBER_PLACEHOLDER) {
    return `tel:${trimmed}`;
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
