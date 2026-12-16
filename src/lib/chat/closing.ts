import { isCallbackConfirmation, isCallbackInvite } from "@/lib/chat/callback";
import { isPersonaChromeText } from "@/lib/chat/persona";
import {
  joinSentences,
  splitMarkdownSentences,
} from "@/lib/chat/sentences";
import { BOOKING_CTA_HREF } from "@/lib/site";

function isGetStartedPrompt(question: string) {
  const q = question.toLowerCase();
  return (
    /\bhow do i get started\b/.test(q) ||
    /\bhow does it work\b/.test(q) ||
    /\bwhat(?:'s| is) the first step\b/.test(q) ||
    /\bhow does working with/.test(q)
  );
}

function isCallFreePrompt(question: string) {
  const q = question.toLowerCase();
  if (/\bfree\b/.test(q) && /\b(?:calls?|consult(?:ation)?s?)\b/.test(q)) return true;
  return /\bis (the |a |this )?(first )?calls? free\b/.test(q);
}

/** The only allowed visitor booking link. Label is exactly "Book a call". */
export const BOOK_A_CALL_MARKDOWN = `[Book a call](${BOOKING_CTA_HREF})`;

export const CLOSING_VARIANTS = [
  `If it helps, you can ${BOOK_A_CALL_MARKDOWN} and we'll look at your business together.`,
  `If you want to go deeper, ${BOOK_A_CALL_MARKDOWN} whenever it suits you.`,
  `Happy to keep answering here, and when you're ready ${BOOK_A_CALL_MARKDOWN}.`,
  `When you want a person on it, ${BOOK_A_CALL_MARKDOWN} and we'll walk through your business.`,
  `A short call is enough to see if this is a fit — ${BOOK_A_CALL_MARKDOWN}.`,
  `Ready when you are: ${BOOK_A_CALL_MARKDOWN} and we'll start with your numbers.`,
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
  "when you want a person on it",
  "we'll walk through your shop",
  "we'll walk through your business",
  "a short call is enough",
  "ready when you are",
  "we'll start with your numbers",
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

function closingFingerprint(text: string) {
  const lower = text.toLowerCase();
  if (lower.includes("if it helps")) return "if it helps";
  if (lower.includes("go deeper")) return "go deeper";
  if (lower.includes("keep answering")) return "keep answering";
  if (lower.includes("person on it")) return "person on it";
  if (lower.includes("short call is enough")) return "short call is enough";
  if (lower.includes("ready when you are")) return "ready when you are";
  return "";
}

export function pickClosing(seed = "", usedClosings: readonly string[] = []) {
  const n = CLOSING_VARIANTS.length;
  const idx = closingIndex(seed);
  const used = new Set(usedClosings.map(closingFingerprint).filter(Boolean));
  for (let i = 0; i < n; i += 1) {
    const candidate = CLOSING_VARIANTS[(idx + i) % n];
    const fingerprint = closingFingerprint(candidate);
    if (!fingerprint || !used.has(fingerprint)) return candidate;
  }
  return CLOSING_VARIANTS[idx] ?? DEFAULT_CLOSING;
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

function isApprovedBookACallSentence(sentence: string) {
  if (/so Vincent can learn about your business/i.test(sentence)) return true;
  if (/to talk through your business/i.test(sentence)) return true;
  const lower = sentence.toLowerCase();
  return CLOSING_MARKERS.some((marker) => lower.includes(marker));
}

function isClosingSentence(sentence: string, question = "") {
  const lower = sentence.toLowerCase();
  if (/so Vincent can learn about your business/i.test(sentence)) {
    return !isGetStartedPrompt(question);
  }
  if (/to talk through your business/i.test(sentence)) {
    return !isCallFreePrompt(question);
  }
  if (/Next is an AI Opportunity Map/i.test(sentence) && !isGetStartedPrompt(question)) {
    return true;
  }
  if (
    /Then we build the automations that pay back first/i.test(sentence) &&
    !isGetStartedPrompt(question)
  ) {
    return true;
  }
  if (isApprovedBookACallSentence(sentence)) {
    return CLOSING_MARKERS.some((marker) => lower.includes(marker));
  }
  const bare = sentence
    .replace(/\[Book a call\]\([^)]+\)/gi, "Book a call")
    .trim();
  if (/^book a call\.?$/i.test(bare)) return true;
  return /book a call/i.test(sentence);
}

export function stripClosingVariants(text: string, question = "") {
  return joinSentences(
    splitMarkdownSentences(text).filter((part) => !isClosingSentence(part, question)),
  );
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
export function stripCtaAfterQuestion(text: string, question = "") {
  const parts = splitMarkdownSentences(text);
  const questionIndex = parts.findIndex((part) => /\?\s*$/.test(part.trim()));
  if (questionIndex === -1) return text.trim();
  return joinSentences(
    parts.filter((part, index) => index <= questionIndex || !isClosingSentence(part, question)),
  );
}

export function hasQuestionSentence(text: string) {
  return splitMarkdownSentences(text).some((part) => /\?\s*$/.test(part.trim()));
}

function replaceBareBookACallClose(
  text: string,
  seed: string,
  usedClosings: readonly string[],
  question = "",
) {
  const parts = splitMarkdownSentences(text);
  if (parts.length === 0) return text;
  const last = parts[parts.length - 1] ?? "";
  if (!isClosingSentence(last, question)) return text;
  const bare = last.replace(/\[Book a call\]\([^)]+\)/gi, "Book a call").trim();
  if (!/^book a call\.?$/i.test(bare)) return text;
  parts[parts.length - 1] = pickClosing(seed, usedClosings);
  return joinSentences(parts);
}

export function applyRotatedClosing(
  text: string,
  seed = "",
  usedClosings: readonly string[] = [],
  question = "",
) {
  const prompt = question || seed;
  const stripped = stripCtaAfterQuestion(
    stripClosingVariants(text.replace(/\s+/g, " ").trim(), prompt),
    prompt,
  );
  if (hasQuestionSentence(stripped)) return stripCtaAfterQuestion(stripped, prompt);
  const one = stripped ? dedupeBookACall(stripped) : "";
  if (endsWithQuestion(one) || hasQuestionSentence(one)) return one;
  if (/so Vincent can learn about your business/i.test(one)) {
    return linkFirstBookACall(one);
  }
  if (/book a call/i.test(one)) {
    return replaceBareBookACallClose(one, seed, usedClosings, prompt);
  }
  if (/request a callback/i.test(one)) return one;
  return one
    ? `${one} ${pickClosing(seed, usedClosings)}`.trim()
    : pickClosing(seed, usedClosings);
}

export function upgradeBareClosing(
  text: string,
  seed = "",
  usedClosings: readonly string[] = [],
) {
  const trimmed = stripCtaAfterQuestion(text.replace(/\s+/g, " ").trim());
  if (!trimmed) return trimmed;
  if (endsWithQuestion(trimmed)) return trimmed;
  const linked = linkFirstBookACall(dedupeBookACall(trimmed));
  if (endsWithQuestion(linked)) return linked;
  const rotated = replaceBareBookACallClose(linked, seed, usedClosings);
  if (rotated !== linked) return rotated;
  if (hasBookingMarkdown(linked)) return linked;
  const closing = pickClosing(seed, usedClosings);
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
  const withoutIdentity = text.replace(
    /I'm Sarah, StorenTech's AI assistant/gi,
    "the assistant",
  );
  if (/\b(?:Sarah|Vince|Mary)\b/i.test(withoutIdentity)) return true;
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
