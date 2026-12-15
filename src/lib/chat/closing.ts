import { isCallbackConfirmation, isCallbackInvite } from "@/lib/chat/callback";
import { BOOKING_CTA_HREF } from "@/lib/site";

/** The only allowed visitor link. Label is exactly "Book a call". */
export const BOOK_A_CALL_MARKDOWN = `[Book a call](${BOOKING_CTA_HREF})`;

export const CLOSING_VARIANTS = [
  `If you want to talk it through, ${BOOK_A_CALL_MARKDOWN} and Vincent can walk you through what would help most.`,
  `If this sounds like your situation, ${BOOK_A_CALL_MARKDOWN} and Vincent can walk you through the next step.`,
  `If your team is juggling this now, ${BOOK_A_CALL_MARKDOWN} and Vincent can walk you through what would help most.`,
  `When you are ready to look at your own numbers, ${BOOK_A_CALL_MARKDOWN} and Vincent can walk you through it.`,
  `Happy to go deeper on this with you: ${BOOK_A_CALL_MARKDOWN} and Vincent can walk you through what would help most.`,
] as const;

export const DEFAULT_CLOSING = CLOSING_VARIANTS[0];

export const DEFENSIVE_GUESSING = [
  "so we do not guess",
  "instead of guessing",
  "rather than guessing",
] as const;

export function hasBookingMarkdown(text: string) {
  return text.includes(BOOK_A_CALL_MARKDOWN);
}

export function pickClosing(seed = "") {
  if (!seed) return DEFAULT_CLOSING;
  let sum = 0;
  for (const ch of seed) sum += ch.charCodeAt(0);
  return CLOSING_VARIANTS[sum % CLOSING_VARIANTS.length] ?? DEFAULT_CLOSING;
}

export function hasDefensiveGuessing(text: string) {
  const lower = text.toLowerCase();
  return DEFENSIVE_GUESSING.some((phrase) => lower.includes(phrase));
}

export function upgradeBareClosing(text: string, seed = "") {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (!trimmed) return trimmed;
  if (hasBookingMarkdown(trimmed)) return trimmed;
  const closing = pickClosing(seed);
  if (/^book a call\.?$/i.test(trimmed)) return closing;
  if (/(?:^|[.!?]\s)Book a call\.$/.test(trimmed)) {
    return trimmed.replace(/Book a call\.$/, closing);
  }
  return trimmed;
}

/** Vincent is allowed on get-started and in a closing that includes the booking link. */
export function hasDisallowedPersonName(text: string) {
  if (/\b(?:Sarah|Vince|Mary)\b/i.test(text)) return true;
  if (/\bVincent Jackson\b/.test(text)) return true;
  const parts = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  for (const sentence of parts) {
    if (!/\bVincent\b/.test(sentence)) continue;
    if (sentence.includes("Book a call so Vincent can learn about your business")) {
      continue;
    }
    if (hasBookingMarkdown(sentence)) continue;
    if (isCallbackInvite(sentence) || isCallbackConfirmation(sentence)) continue;
    return true;
  }
  return false;
}
