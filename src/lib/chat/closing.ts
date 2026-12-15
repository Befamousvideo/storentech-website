import { isCallbackConfirmation, isCallbackInvite } from "@/lib/chat/callback";
import { isPersonaChromeText } from "@/lib/chat/persona";
import { BOOKING_CTA_HREF } from "@/lib/site";

/** The only allowed visitor booking link. Label is exactly "Book a call". */
export const BOOK_A_CALL_MARKDOWN = `[Book a call](${BOOKING_CTA_HREF})`;

export const CLOSING_VARIANTS = [
  `If it helps, you can ${BOOK_A_CALL_MARKDOWN} and we'll look at your business together.`,
  `Want to go deeper on this? ${BOOK_A_CALL_MARKDOWN} whenever it suits you.`,
  `Happy to keep answering questions here. When you're ready, ${BOOK_A_CALL_MARKDOWN}.`,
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

export function endsWithQuestion(text: string) {
  return /\?\s*$/.test(text.trim());
}

export function stripCtaAfterQuestion(text: string) {
  return text
    .replace(/\?\s+(?:[^.?\n]*\[Book a call\][^.?\n]*\.?|Book a call\.?)\s*$/i, "?")
    .trim();
}

export function upgradeBareClosing(text: string, seed = "") {
  const trimmed = stripCtaAfterQuestion(text.replace(/\s+/g, " ").trim());
  if (!trimmed) return trimmed;
  if (endsWithQuestion(trimmed)) return trimmed;
  if (hasBookingMarkdown(trimmed)) return trimmed;
  const closing = pickClosing(seed);
  if (/^book a call\.?$/i.test(trimmed)) return closing;
  if (/(?:^|[.!?]\s)Book a call\.$/.test(trimmed)) {
    return trimmed.replace(/Book a call\.$/, closing);
  }
  return trimmed;
}

/** Vincent is allowed on get-started, callback confirmation, and booking-markdown closings.
 * The configured persona name may appear in header and greeting chrome only. */
export function hasDisallowedPersonName(text: string) {
  if (isPersonaChromeText(text)) return false;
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
