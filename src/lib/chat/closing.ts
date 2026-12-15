import { isCallbackConfirmation, isCallbackInvite } from "@/lib/chat/callback";
import { isPersonaChromeText } from "@/lib/chat/persona";
import {
  joinSentences,
  splitMarkdownSentences,
} from "@/lib/chat/sentences";
import { BOOKING_CTA_HREF } from "@/lib/site";

/** The only allowed visitor booking link. Label is exactly "Book a call". */
export const BOOK_A_CALL_MARKDOWN = `[Book a call](${BOOKING_CTA_HREF})`;

export const CLOSING_VARIANTS = [
  `If it helps, you can ${BOOK_A_CALL_MARKDOWN} and we'll look at your business together.`,
  `If you want to go deeper, ${BOOK_A_CALL_MARKDOWN} whenever it suits you.`,
  `Happy to keep answering here, and when you're ready ${BOOK_A_CALL_MARKDOWN}.`,
] as const;

export const DEFAULT_CLOSING = CLOSING_VARIANTS[0];

const CLOSING_MARKERS = [
  "if it helps, you can",
  "if you want to go deeper",
  "want to go deeper on this",
  "happy to keep answering here",
  "happy to keep answering questions here",
  "we'll look at your business together",
  "whenever it suits you",
  "when you're ready",
];

export const DEFENSIVE_GUESSING = [
  "so we do not guess",
  "instead of guessing",
  "rather than guessing",
] as const;

export function hasBookingMarkdown(text: string) {
  return text.includes(BOOK_A_CALL_MARKDOWN);
}

export function closingIndex(seed = "") {
  if (!seed) return 0;
  let sum = 0;
  for (const ch of seed) sum += ch.charCodeAt(0);
  return Math.abs(sum) % CLOSING_VARIANTS.length;
}

export function pickClosing(seed = "") {
  return CLOSING_VARIANTS[closingIndex(seed)] ?? DEFAULT_CLOSING;
}

export function hasDefensiveGuessing(text: string) {
  const lower = text.toLowerCase();
  return DEFENSIVE_GUESSING.some((phrase) => lower.includes(phrase));
}

export function endsWithQuestion(text: string) {
  return /\?\s*$/.test(text.trim());
}

export function bookACallCount(text: string) {
  return (text.match(/Book a call/gi) ?? []).length;
}

export function linkFirstBookACall(text: string) {
  if (hasBookingMarkdown(text)) return text;
  return text.replace(/Book a call/i, BOOK_A_CALL_MARKDOWN);
}

function isClosingSentence(sentence: string) {
  const lower = sentence.toLowerCase();
  return CLOSING_MARKERS.some((marker) => lower.includes(marker));
}

export function stripClosingVariants(text: string) {
  return joinSentences(splitMarkdownSentences(text).filter((part) => !isClosingSentence(part)));
}

/** Keep the first "Book a call" and drop later sentences that repeat it. */
export function dedupeBookACall(text: string) {
  const parts = splitMarkdownSentences(text);
  let seen = false;
  const kept: string[] = [];
  for (const part of parts) {
    if (/book a call/i.test(part)) {
      if (seen) continue;
      seen = true;
    }
    kept.push(part);
  }
  return linkFirstBookACall(joinSentences(kept));
}

/**
 * Markdown- and URL-aware. A `[text](url)` link is one token, so dots in the
 * booking URL do not split the sentence. When any earlier sentence ends in "?",
 * drop any trailing sentence that contains "Book a call".
 */
export function stripCtaAfterQuestion(text: string) {
  const parts = splitMarkdownSentences(text);
  const questionIndex = parts.findIndex((part) => /\?\s*$/.test(part.trim()));
  if (questionIndex === -1) return text.trim();
  return joinSentences(
    parts.filter((part, index) => index <= questionIndex || !/book a call/i.test(part)),
  );
}

export function hasQuestionSentence(text: string) {
  return splitMarkdownSentences(text).some((part) => /\?\s*$/.test(part.trim()));
}

export function applyRotatedClosing(text: string, seed = "") {
  const stripped = stripCtaAfterQuestion(stripClosingVariants(text.replace(/\s+/g, " ").trim()));
  if (hasQuestionSentence(stripped)) return stripCtaAfterQuestion(stripped);
  const one = stripped ? dedupeBookACall(stripped) : "";
  if (endsWithQuestion(one) || hasQuestionSentence(one)) return one;
  if (/book a call/i.test(one)) return one;
  if (/request a callback/i.test(one)) return one;
  return one ? `${one} ${pickClosing(seed)}`.trim() : pickClosing(seed);
}

export function upgradeBareClosing(text: string, seed = "") {
  const trimmed = stripCtaAfterQuestion(text.replace(/\s+/g, " ").trim());
  if (!trimmed) return trimmed;
  if (endsWithQuestion(trimmed)) return trimmed;
  const linked = linkFirstBookACall(dedupeBookACall(trimmed));
  if (endsWithQuestion(linked)) return linked;
  if (hasBookingMarkdown(linked)) return linked;
  const closing = pickClosing(seed);
  if (/^book a call\.?$/i.test(linked)) return closing;
  if (/(?:^|[.!?]\s)Book a call\.$/.test(linked)) {
    return linked.replace(/Book a call\.$/, closing);
  }
  return linked;
}

/** Vincent is allowed on get-started, callback confirmation, and booking-markdown closings.
 * The configured persona name may appear in header and greeting chrome only. */
export function hasDisallowedPersonName(text: string) {
  if (isPersonaChromeText(text)) return false;
  if (/\b(?:Sarah|Vince|Mary)\b/i.test(text)) return true;
  if (/\bVincent Jackson\b/.test(text)) return true;
  const parts = splitMarkdownSentences(text);
  for (const sentence of parts) {
    if (!/\bVincent\b/.test(sentence)) continue;
    if (/so Vincent can learn about your business/i.test(sentence)) {
      continue;
    }
    if (hasBookingMarkdown(sentence)) continue;
    if (isCallbackInvite(sentence) || isCallbackConfirmation(sentence)) continue;
    return true;
  }
  return false;
}
