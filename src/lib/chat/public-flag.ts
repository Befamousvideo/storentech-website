import { offer } from "@/lib/site";

function isTruthy(value: string | undefined) {
  const normalized = value?.trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "on" || normalized === "yes";
}

/**
 * Optional client flag. The widget always posts to /api/chat and falls
 * back to grounded site answers if that request fails. This flag is kept
 * so existing Preview env vars stay valid. It is not required in production.
 */
export const PUBLIC_AI_CHAT_ENABLED = isTruthy(
  process.env.NEXT_PUBLIC_AI_CHAT_ENABLED,
);

export const CHAT_INTERVIEW_CTA = offer.interviewCta;
export const CHAT_BOOK_CTA = offer.bookingCta;
