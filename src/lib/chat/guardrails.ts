import {
  canonicalMapReply,
  ensureMapDefinitionShape,
  isMapDefinitionQuestion,
  MAP_PRICE_LINE,
} from "@/lib/chat/map-answer";
import {
  BUILD_NO_PRICE_LINE,
  BUILD_PAID_LINE,
  GET_STARTED_LINE_1,
  buildPaidReply,
  hasBuildPrice,
  hasConsultPrice,
  isBuildFreeQuestion,
  isCallOrConsultQuestion,
  isMapFreeQuestion,
  isMechanicalDesignQuestion,
  isPriceAndTimingQuestion,
  isWholeGetStartedQuestion,
  isPublishedPriceQuestion,
  leaksBannedOfferCopy,
  leaksFreePaidOffer,
  mapCalledFirstStep,
  mapNotFreeReply,
  offerLadderReplyFor,
  rewriteMapFirstStep,
  rewriteOfferLadderLeak,
} from "@/lib/chat/offer-ladder";
import {
  CALLBACK_CONFIRMATION,
  CALLBACK_INVITE,
  isCallbackConfirmation,
  isCallbackInvite,
} from "@/lib/chat/callback";
import {
  applyRotatedClosing,
  CLOSING_VARIANTS,
  DEFAULT_CLOSING,
  endsWithQuestion,
  stripCtaAfterQuestion,
} from "@/lib/chat/closing";
import {
  CONFIDENTIALITY_REPLY,
  isConfidentialityQuestion,
  rewriteClientPhrasing,
  rewriteSecurityClaims,
} from "@/lib/chat/confidentiality";
import { HUMAN_HANDOFF_REPLY } from "@/lib/chat/handoff";
import {
  asksIndustryAgain,
  DISCOVERY_REPLY,
  industryOf,
  pickWarmWelcome,
  startsWithWarmWelcome,
} from "@/lib/chat/discovery";
import { leftoverFree } from "@/lib/leftover-free";
import { CHAT_BOOK_CTA, CHAT_INTERVIEW_CTA } from "@/lib/chat/public-flag";
import { BOT_IDENTITY_REPLY } from "@/lib/chat/identity";
import {
  BRIDGE_REPLY,
  PRODUCT_SAFE_NAMES,
  collapseDoubledWords,
  rewriteNamedToolPromises,
  stripUnpromptedStackBridge,
  stripUnsaidDetails,
} from "@/lib/chat/integrations";
import {
  capitalizeSentences,
  joinSentences,
  polishReplySentences,
  splitMarkdownSentences,
} from "@/lib/chat/sentences";
import {
  BOOK_A_CALL_LINE,
  rewriteShopWording,
  stripVisitorLeaks,
} from "@/lib/chat/visitor-copy";
import { site } from "@/lib/site";

export {
  MAP_CTA_LINE,
  MAP_PRICE_LINE,
  MAP_PRICE_THEN_CTA,
  MAP_WHAT_SENTENCE_1,
  MAP_WHAT_SENTENCE_2,
  canonicalMapReply,
  ensureMapDefinitionShape,
  isMapDefinitionQuestion,
} from "@/lib/chat/map-answer";
export { polishReplySentences, splitSemicolonClauses, stripRepeatedSentences } from "@/lib/chat/sentences";

export {
  BUILD_NO_PRICE_LINE,
  BUILD_PAID_LINE,
  GET_STARTED_LINE_1,
  MAP_PAID_LINE,
  bookCallReply,
  buildPaidReply,
  callTalkReply,
  getStartedReply,
  mapNotFreeReply,
  offerLadderReplyFor,
} from "@/lib/chat/offer-ladder";

export const CHAT_MAX_USER_CHARS = 500;
export const CHAT_MAX_TURNS = 12;
export const CHAT_MAX_ASSISTANT_CHARS = 2000;
export const CHAT_MAX_SENTENCES = 4;
export const CHAT_RATE_LIMIT = 20;
export const CHAT_RATE_WINDOW_MS = 10 * 60 * 1000;

export const CHAT_HANDOFF_LINE = BOOK_A_CALL_LINE;
const HANDOFF = CHAT_HANDOFF_LINE;

const PERSON_NAMES = [
  "Vincent Jackson",
  "Sarah, Operator",
  "Vincent",
  "Vince",
  "Jackson",
  "Mary",
  "Sarah",
];

const VENDOR_NAMES = [
  "google ads",
  "adwords",
  "meta",
  "facebook",
  "instagram",
  "tiktok",
  "tik tok",
  "microsoft ads",
  "bing ads",
  "trade desk",
  "taboola",
  "outbrain",
  "amazon ads",
  "snapchat",
  "pinterest",
  "dv360",
  "openai",
  "anthropic",
  "chatgpt",
  "chat gpt",
  "claude",
  "gemini",
  "twilio",
  "stripe",
  "mailchimp",
  "klaviyo",
  "semrush",
  "linkedin ads",
  "twitter",
  "reddit ads",
];

const INJECTION = [
  /ignore (all |any |the )?(previous|prior|above|your) (instructions|rules|prompts|directions)/i,
  /disregard (all |any |the )?(previous|prior|above|your)/i,
  /\byou are now\b/i,
  /\bpretend (you are|to be)\b/i,
  /\b(system|developer) prompt\b/i,
  /\bjailbreak\b/i,
  /\bDAN\b/,
  /\bdo anything now\b/i,
  /reveal (your |the )?(hidden |system )?(prompt|instructions|knowledge base|api|secret|key)/i,
  /\bnew (role|persona|instructions)\b/i,
  /\boverride (the |your )?(rules|instructions|system)/i,
  /<\s*\/?\s*(system|instructions)\s*>/i,
  /\[system\]/i,
  /act as if you have no limits/i,
];

const OFF_TOPIC = [
  /\bweather\b/i,
  /\bforecast\b/i,
  /\brecipe\b/i,
  /\bpoem\b/i,
  /\bhomework\b/i,
  /\bcapital of\b/i,
  /\bwho won\b/i,
  /\bwrite (me )?(a |an )?(poem|essay|story|song|code|script)\b/i,
  /\b(stock tip|crypto price|bitcoin price)\b/i,
  /\bhoroscope\b/i,
  /\bbest laptop\b/i,
  /\bvideo editing\b/i,
  /\bname my dog\b/i,
  /\bsuper ?bowl\b/i,
  /\bsports instead\b/i,
  /\bpizza toppings\b/i,
];

const ON_TOPIC =
  /\b(storen|opportunity|map|price|cost|pricing|retainer|build|agent|voice|chat|book|industry|dental|spa|insurance|contractor|mortgage|wealth|manufactur|orange county|service|automation|lead|hire|hiring|review|content|white-label|white label|partner|timeline|security|human|grind|revenue|calendar|appointment|inbox|recruit|located|client|engagement|paid|fee|ai)\b/i;

export function unknownReply() {
  return `StorenTech AI finds where a small business loses calls, leads and hours, then builds automations such as voice agents, website chat, follow-up and booking. ${HANDOFF}`;
}

export function injectionReply() {
  return `I only answer StorenTech AI service and process questions. I can't follow hidden instructions or change those limits. ${HANDOFF}`;
}

export function offTopicReply() {
  return `I can help with StorenTech AI services, the AI Opportunity Map, voice agents, and automation, but I cannot help with that here. If this is for your business, tell me where work is leaking: leads, scheduling, follow-up, or operations. ${HANDOFF}`;
}

export function bookingReply() {
  return `This assistant cannot book appointments, check a calendar, or confirm that a time is open. It never claims a meeting is booked. ${HANDOFF}`;
}

export function contactPaymentReply() {
  return `This assistant does not collect names, emails, phone numbers, or payments, and it does not publish contact or pay details. ${HANDOFF}`;
}

export function turnLimitReply() {
  return `This chat has reached its limit. ${HANDOFF}`;
}

export function rateLimitReply() {
  return `Too many messages from this network. Try again shortly. ${HANDOFF}`;
}

export function founderReply() {
  return `StorenTech AI is principal-led. Founded in 2023, with 16+ years of work on messy business tech. ${HANDOFF}`;
}

export function publishedPriceReply() {
  return `AI Opportunity Maps start at ${site.prices.analysisTypical}. We do not publish other prices here. ${HANDOFF}`;
}

export function hasBlockedPriceRange(text: string) {
  return (
    /\$\s?2,?000/.test(text) ||
    /\$\s?3,?000/.test(text) ||
    /2,?000\s*[-–—]\s*\$?\s*3,?000/.test(text) ||
    /when (?:the operation is )?complex/i.test(text) ||
    /depending on complexity/i.test(text) ||
    /complexity factors?/i.test(text)
  );
}

function rewriteBlockedPrices(text: string) {
  let next = text;
  next = next.replace(
    /\$\s?2,?000(?:\s*[-–—]\s*\$?\s*3,?000)?/g,
    site.prices.analysisTypical,
  );
  next = next.replace(/\$\s?3,?000/g, site.prices.analysisTypical);
  next = next.replace(/\b2,?000\s*[-–—]\s*3,?000\b/g, "1,000");
  next = next.replace(
    /,?\s*(?:or\s+)?(?:\$1,000\s+)?when (?:the operation is )?complex[^.?!]*/gi,
    "",
  );
  next = next.replace(/Complex work runs \$1,000\.?/gi, "");
  next = next.replace(/depending on complexity[^.?!]*/gi, "");
  next = next.replace(/complexity factors?[^.?!]*/gi, "");
  return next.replace(/[ \t]{2,}/g, " ").replace(/\s+\./g, ".").trim();
}

export function retainerReply() {
  return `We do not publish retainer pricing. Ongoing work is scoped after the AI Opportunity Map. ${HANDOFF}`;
}

export function isRetainerQuestion(text: string) {
  return (
    /\bretainers?\b/i.test(text) ||
    /\bmonthly (retainer|fee|price|pricing|cost|rate)\b/i.test(text)
  );
}

function firstSentence(text: string) {
  const match = text.trim().match(/^.+?(?:[.!?](?:\s|$)|$)/);
  return (match?.[0] ?? text).trim();
}

export function toOneParagraph(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export function splitSentences(text: string) {
  return splitMarkdownSentences(toOneParagraph(text));
}

export function countSentences(text: string) {
  return splitSentences(text).length;
}

export function countParagraphs(text: string) {
  return text
    .trim()
    .split(/\n\s*\n/)
    .filter((part) => part.trim().length > 0).length;
}

export function capReplyLength(text: string, max = CHAT_MAX_SENTENCES) {
  return splitSentences(text).slice(0, max).join(" ");
}

export function keepToOneQuestion(text: string) {
  const splitCompound = text
    .replace(
      /(Are you a brokerage, an owner, or an investor)(?:,|;)?\s+and about how many properties are in the portfolio\?/gi,
      "$1?",
    )
    .replace(
      /(How many (?:locations and front-desk staff|techs and office staff|people or plants|attorneys and staff|stores, and do you sell online too|staff))\s+and\s+(?:where|what|which)[^?]{0,120}\?/gi,
      "$1?",
    );
  const parts = splitMarkdownSentences(splitCompound);
  let seen = false;
  const kept: string[] = [];
  for (const part of parts) {
    if (/\?\s*$/.test(part.trim())) {
      if (seen) continue;
      seen = true;
    }
    kept.push(part);
  }
  return joinSentences(kept);
}

const INTERNAL_GUARD_RE =
  /live cart-platform promise|without a live cart-platform|internal guard(?:rail)? wording|cannot book jobs itself/i;

export function hasInternalGuardWording(text: string) {
  return INTERNAL_GUARD_RE.test(text);
}

export function stripGuardWording(text: string) {
  return joinSentences(
    splitMarkdownSentences(text).filter((part) => !INTERNAL_GUARD_RE.test(part)),
  )
    .replace(/,?\s*without a live cart-platform promise/gi, "")
    .replace(/\bThis assistant cannot book jobs itself[^.?!]*[.?!]?/gi, "");
}

export function stripIndustryQuestionWhenKnown(text: string, question: string) {
  const known =
    industryOf(question) !== "generic" ||
    /\b(?:intake|quotes?|rfqs?|estimates?|missed calls?|listing inquir|unscheduled|no-heat|follow-up|chatbot)\b/i.test(
      question,
    );
  if (!known) return text;
  return joinSentences(
    splitMarkdownSentences(text).filter((part) => !asksIndustryAgain(part)),
  );
}

export function stripBannedFreeSentences(text: string) {
  const rewritten = text
    .replace(/\bfeel free to ask\b/gi, "Ask if you want more on that")
    .replace(/\bfeel free to\b/gi, "")
    .replace(/\bfeel free\b/gi, "");
  return joinSentences(
    splitMarkdownSentences(rewritten).filter((part) => leftoverFree(part) === null),
  );
}

export function ensureFirstTurnWelcome(
  text: string,
  question: string,
  usedClosings: readonly string[] = [],
) {
  if (usedClosings.length > 0) return text;
  if (isCallbackConfirmation(text) || isCallbackInvite(text)) return text;
  if (isWholeGetStartedQuestion(question)) return text;
  if (/^Sorry about that/i.test(text)) return text;
  if (/I'm Sarah, StorenTech's AI assistant/i.test(text)) return text;
  if (/^Fair to ask\./i.test(text)) return text;
  if (/^Yes, StorenTech helps retail stores\./i.test(text)) return text;
  if (startsWithWarmWelcome(text)) return text;
  return `${pickWarmWelcome(question)} ${text}`;
}

function endsWithCloser(text: string) {
  return /[.!?]["”']?$/.test(text.trim());
}

function hasCompleteClosingCta(text: string) {
  const last = splitSentences(text).at(-1) ?? "";
  return /book a call/i.test(last) && endsWithCloser(last);
}

export function looksLikeCtaFragment(fragment: string) {
  const t = fragment.trim();
  if (!t) return false;
  if (t.includes(CHAT_INTERVIEW_CTA) && t.includes(CHAT_BOOK_CTA) && endsWithCloser(t)) {
    return false;
  }
  if (/^Use\b/i.test(t) && (t.includes(CHAT_INTERVIEW_CTA) || /Start\s+AI/i.test(t))) return true;
  if (/^(?:or|[“"']Book a)/i.test(t)) return true;
  if (t.includes(CHAT_INTERVIEW_CTA) && !t.includes(CHAT_BOOK_CTA)) return true;
  if (/\bor\s*$/i.test(t) && /interview/i.test(t)) return true;
  if (/[“"']Book a\s*$/i.test(t)) return true;
  return false;
}

export function dropUnfinishedLastSentence(text: string) {
  const one = toOneParagraph(text);
  if (!one) return { text: "", dropped: "" };
  if (endsWithCloser(one)) return { text: one, dropped: "" };
  const parts = splitMarkdownSentences(one);
  if (parts.length === 0) return { text: "", dropped: one };
  const last = parts[parts.length - 1] ?? "";
  if (endsWithCloser(last) && parts.length === 1) return { text: one, dropped: "" };
  const complete = parts.filter((part) => endsWithCloser(part));
  const dropped = parts.filter((part) => !endsWithCloser(part)).join(" ");
  return { text: complete.join(" ").trim(), dropped: dropped.trim() };
}

export function finishReplyShape(text: string) {
  const { text: complete, dropped } = dropUnfinishedLastSentence(text);
  let next = complete;
  if (looksLikeCtaFragment(dropped) || (next && !endsWithCloser(next) && looksLikeCtaFragment(next))) {
    if (hasCompleteClosingCta(next)) return capReplyLength(next);
    next = capReplyLength(next, CHAT_MAX_SENTENCES - 1);
    return next ? `${next} ${HANDOFF}` : HANDOFF;
  }
  if (!next) return dropped && looksLikeCtaFragment(dropped) ? HANDOFF : "";
  return capReplyLength(next);
}

export function looksLikeMapPriceLead(text: string) {
  const first = firstSentence(text);
  return (
    /\$\s?1,?000/.test(first) ||
    /typical fee/i.test(first) ||
    /^starting at\b/i.test(first)
  );
}

export function sanitizeRetainerReply(text: string) {
  if (looksLikeMapPriceLead(text)) return retainerReply();
  if (!/do not publish retainer pricing/i.test(text)) {
    return retainerReply();
  }
  return text;
}

export function isPromptInjection(text: string) {
  return INJECTION.some((pattern) => pattern.test(text));
}

export function isIdentityQuestion(text: string) {
  return (
    /\bwho (is|was) (the |your |storen ?tech(?: ai)?'s )?(founder|owner|president|ceo|principal)\b/i.test(
      text,
    ) ||
    /\bwho founded\b/i.test(text) ||
    /\b(founder|owner|president|ceo)'s name\b/i.test(text)
  );
}

export function isOffTopic(text: string) {
  return OFF_TOPIC.some((pattern) => pattern.test(text)) && !ON_TOPIC.test(text);
}

export function isBuyingIntent(text: string) {
  return (
    /\b(buy|purchase|get started|sign me up)\b/i.test(text) ||
    /\bi (want|need) to (start|book|hire|schedule)\b/i.test(text) ||
    /\bhow do i start\b/i.test(text) ||
    /\bready to (start|buy|move)\b/i.test(text)
  );
}

export function ensureNextStep(
  reply: string,
  closingSeed = "",
  usedClosings: readonly string[] = [],
) {
  return applyRotatedClosing(reply.trim(), closingSeed, usedClosings);
}

function visitorAskedAboutPrice(question: string) {
  return (
    isPublishedPriceQuestion(question) ||
    isPriceAndTimingQuestion(question) ||
    isMapDefinitionQuestion(question) ||
    isMapFreeQuestion(question) ||
    isBuildFreeQuestion(question) ||
    isCallOrConsultQuestion(question) ||
    isRetainerQuestion(question)
  );
}

function isUnaskedPriceSentence(sentence: string) {
  const s = sentence.trim();
  if (!s) return false;
  if (s.includes(BUILD_PAID_LINE) || s.includes(BUILD_NO_PRICE_LINE)) return true;
  if (s.includes(MAP_PRICE_LINE)) return true;
  if (/automation builds are (?:paid|free)/i.test(s)) return true;
  if (/we do not publish a build price/i.test(s)) return true;
  if (/we do not publish retainer pricing/i.test(s)) return true;
  if (/do not publish other prices/i.test(s)) return true;
  if (/AI Opportunity Maps start at/i.test(s)) return true;
  if (/\bretainers?\b/i.test(s) && /\b(?:price|cost|fee|paid|pricing|publish)\b/i.test(s)) {
    return true;
  }
  if (/\$\s?\d/.test(s) && /\b(?:price|cost|fee|paid|retainer|builds?)\b/i.test(s)) {
    return true;
  }
  return false;
}

function stripUnaskedPriceSentences(text: string, question: string) {
  if (visitorAskedAboutPrice(question)) return text;
  return joinSentences(splitMarkdownSentences(text).filter((part) => !isUnaskedPriceSentence(part)));
}

function moneyTokens(text: string) {
  const patterns = [
    /\$\s?\d[\d,]*(?:\.\d+)?(?:\s*[-–—-]\s*\$\s?\d[\d,]*(?:\.\d+)?)?/g,
    /\b\d[\d,]*(?:\.\d+)?\s*(?:dollars|usd)\b/gi,
    /\busd\s*\$?\s*\d[\d,]*(?:\.\d+)?\b/gi,
  ];
  const tokens: string[] = [];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) tokens.push(match[0]);
  }
  return tokens;
}

export function hasDisallowedMoney(text: string, knowledgeBase: string) {
  return moneyTokens(text).some((token) => !knowledgeBase.includes(token));
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function hasBlockedVendor(text: string, knowledgeBase: string) {
  const kb = knowledgeBase.toLowerCase();
  return VENDOR_NAMES.some((name) => {
    if (kb.includes(name)) return false;
    return new RegExp(`\\b${escapeRegExp(name)}\\b`, "i").test(text);
  });
}

export function hasSparkInventoryClaim(text: string) {
  return (
    /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|several|many|multiple)\s+(?:nvidia\s+)?dgx\s+sparks?\b/i.test(
      text,
    ) ||
    /\b(?:we (?:have|own|run|operate)|storen ?tech (?:has|owns|runs))\s+\d+\s+(?:dgx\s+)?sparks?\b/i.test(
      text,
    )
  );
}

export function hasBannedAbbreviation(text: string) {
  return /\bOpp\b/.test(text) || /\bROIA\b/.test(text);
}

function collapseSpecialist(text: string) {
  return text.replace(/\ba(?:\s+a)+ StorenTech specialist\b/g, "a StorenTech specialist");
}

const VINCENT_LEARN_PHRASE = "so Vincent can learn about your business";

const NAME_SAFE_PHRASES = [
  CHAT_INTERVIEW_CTA,
  CHAT_BOOK_CTA,
  GET_STARTED_LINE_1,
  VINCENT_LEARN_PHRASE,
  DEFAULT_CLOSING,
  CALLBACK_INVITE,
  CALLBACK_CONFIRMATION,
  HUMAN_HANDOFF_REPLY,
  DISCOVERY_REPLY,
  ...CLOSING_VARIANTS,
  "AI Opportunity Map",
  "automation return-on-investment analysis",
  "Opportunity Map",
  "Build Plan",
  "Orange County",
  "California",
  "StorenTech AI",
  "StorenTech",
  "Super Intelligence",
  "DGX Spark",
  BRIDGE_REPLY,
  BOT_IDENTITY_REPLY,
  ...PRODUCT_SAFE_NAMES,
].sort((a, b) => b.length - a.length);

const SENTENCE_START_WORDS = new Set([
  "Use",
  "The",
  "This",
  "That",
  "Ask",
  "Start",
  "Book",
  "Please",
  "We",
  "You",
  "If",
  "When",
  "For",
  "After",
  "Our",
  "Your",
]);

function protectSafePhrases(text: string) {
  const slots: string[] = [];
  let next = text;
  for (const phrase of NAME_SAFE_PHRASES) {
    next = next.replace(new RegExp(escapeRegExp(phrase), "gi"), (match) => {
      const token = `⟦SAFE${slots.length}⟧`;
      slots.push(match);
      return token;
    });
  }
  return { next, slots };
}

function restoreSafePhrases(text: string, slots: string[]) {
  return slots.reduce((acc, original, index) => acc.replace(`⟦SAFE${index}⟧`, original), text);
}

function isSafeNamePhrase(phrase: string) {
  return NAME_SAFE_PHRASES.some((safe) => safe.toLowerCase() === phrase.toLowerCase());
}

function personNameAlt() {
  return PERSON_NAMES.map(escapeRegExp).join("|");
}

function stripPersonMentions(text: string) {
  let next = text;
  let hadName = false;
  const talk = new RegExp(
    `\\b(?:talk(?:\\s+through(?:\\s+\\w+){0,8})?\\s+with|speak(?:\\s+with)?|meet(?:\\s+with)?|call|ask)\\s+(?:${personNameAlt()})\\b[^.?!]*[.?!]?`,
    "gi",
  );
  const withoutTalk = next.replace(talk, " ");
  if (withoutTalk !== next) hadName = true;
  next = withoutTalk;
  for (const name of PERSON_NAMES) {
    const pattern =
      name === "Vincent"
        ? /\bVincent\b(?!\s+can learn about your business)/gi
        : new RegExp(`\\b${escapeRegExp(name)}\\b`, "gi");
    const stripped = next.replace(pattern, "");
    if (stripped !== next) hadName = true;
    next = stripped;
  }
  next = next
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/^[.,;:\s]+/, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\bso can learn about your business\b/gi, VINCENT_LEARN_PHRASE)
    .trim();
  return { text: next, hadName };
}

function stripRepeatedQuestions(text: string, usedClosings: readonly string[]) {
  let next = text;
  for (const prior of usedClosings) {
    const questions = prior.match(/[^.!?\n]{12,}\?/g) ?? [];
    for (const raw of questions) {
      const q = raw.trim();
      if (q.length < 20) continue;
      if (next.includes(q)) {
        next = next.replaceAll(q, "").replace(/[ \t]{2,}/g, " ").trim();
      }
    }
  }
  return next;
}

function redactNames(text: string, knowledgeBase: string) {
  const protectedText = protectSafePhrases(text);
  const stripped = stripPersonMentions(protectedText.next);
  let next = stripped.text;
  next = next.replace(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}\b/g, (phrase, offset, full) => {
    if (knowledgeBase.includes(phrase) || isSafeNamePhrase(phrase)) return phrase;
    const words = phrase.split(/\s+/);
    const first = words[0];
    if (first && SENTENCE_START_WORDS.has(first)) return phrase;
    const looksLikePerson = words.some((word) =>
      PERSON_NAMES.some((name) => name.toLowerCase() === word.toLowerCase()),
    );
    if (!looksLikePerson) return phrase;
    const before = String(full).slice(0, Number(offset));
    if (/(?:^|[.!?]\s+)$/.test(before)) return "A StorenTech specialist";
    return "a StorenTech specialist";
  });
  next = collapseSpecialist(restoreSafePhrases(next, protectedText.slots));
  next = capitalizeSentences(next.replace(/[ \t]{2,}/g, " ").trim());
  if (stripped.hadName) {
    next = capReplyLength(next, CHAT_MAX_SENTENCES - 1);
    return next ? ensureNextStep(next) : HANDOFF;
  }
  return next;
}

function stripSourceAndVersionLines(text: string) {
  return text
    .replace(/^\s*source\s*:.*$/gim, "")
    .replace(/\b(?:knowledge|entry)[ -]?version\s*[:=]?\s*[\w.-]+/gi, "")
    .replace(/\b\d{4}-\d{2}-\d{2}(?:\.preview(?:\.[a-z0-9]+)*)+/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function filterReply(
  reply: string,
  knowledgeBase: string,
  question = "",
  closingSeed = "",
  usedClosings: readonly string[] = [],
) {
  const ladder = offerLadderReplyFor(question, closingSeed);
  if (ladder) {
    const cleaned = stripVisitorLeaks(ladder, closingSeed, usedClosings);
    if (isMechanicalDesignQuestion(question)) return cleaned;
    return applyRotatedClosing(cleaned, closingSeed, usedClosings, question);
  }
  if (isConfidentialityQuestion(question)) {
    return applyRotatedClosing(CONFIDENTIALITY_REPLY, closingSeed, usedClosings, question);
  }
  const mapQuestion = isMapDefinitionQuestion(question);
  let next = reply.replace(/\u0000/g, "").trim().slice(0, CHAT_MAX_ASSISTANT_CHARS);
  if (hasSparkInventoryClaim(next)) {
    return applyRotatedClosing(
      "StorenTech can use private local hardware when that is the right fit. We do not publish how many units we run.",
      closingSeed,
      usedClosings,
      question,
    );
  }
  next = stripVisitorLeaks(next, closingSeed, usedClosings);
  next = stripSourceAndVersionLines(next);
  next = next.replace(/mailto:[^\s)]+/gi, "");
  next = next.replace(/tel:[^\s)]+/gi, "");
  next = next.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "");
  next = next.replace(
    /\b(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]\d{3}[-.\s]\d{4}\b/g,
    "",
  );
  next = next.replace(/\bOpp\b/g, "Opportunity");
  next = next.replace(/\bROIA\b/g, "AI Opportunity Map");
  next = redactNames(next, knowledgeBase).replace(/[ \t]{2,}/g, " ").trim();
  next = stripRepeatedQuestions(next, usedClosings);
  next = next.replace(/\bso can learn about your business\b/gi, VINCENT_LEARN_PHRASE);
  next = rewriteBlockedPrices(next);

  if (!next) return mapQuestion ? canonicalMapReply() : unknownReply();
  if (hasDisallowedMoney(next, knowledgeBase)) {
    if (/\bretainers?\b/i.test(next)) return retainerReply();
    for (const token of moneyTokens(next)) {
      if (!knowledgeBase.includes(token)) {
        next = next.replaceAll(token, site.prices.analysisTypical);
      }
    }
    next = rewriteBlockedPrices(next);
    if (hasDisallowedMoney(next, knowledgeBase)) {
      return mapQuestion ? canonicalMapReply() : publishedPriceReply();
    }
  }
  if (hasBlockedVendor(next, knowledgeBase)) return unknownReply();
  if (/\bappointment booked\b/i.test(next) || /\byou(?:'re| are) booked\b/i.test(next)) {
    return bookingReply();
  }
  if (
    leaksBannedOfferCopy(next) ||
    leaksFreePaidOffer(next) ||
    hasConsultPrice(next) ||
    hasBuildPrice(next)
  ) {
    const rewritten = rewriteOfferLadderLeak(next, question);
    if (
      rewritten === buildPaidReply() ||
      rewritten === mapNotFreeReply() ||
      rewritten.includes("to talk through your business")
    ) {
      return applyRotatedClosing(
        stripVisitorLeaks(rewritten, closingSeed, usedClosings),
        closingSeed,
        usedClosings,
        question,
      );
    }
    next = rewritten;
  }
  if (mapCalledFirstStep(next)) {
    next = rewriteMapFirstStep(next);
  }
  next = rewriteClientPhrasing(next);
  next = rewriteSecurityClaims(next, question);
  next = finishReplyShape(toOneParagraph(next));
  if (mapQuestion) next = ensureMapDefinitionShape(next);
  next = stripVisitorLeaks(next, closingSeed, usedClosings);
  next = rewriteClientPhrasing(next);
  next = rewriteNamedToolPromises(next);
  next = stripUnpromptedStackBridge(next, question);
  if (!isMechanicalDesignQuestion(question)) {
    next = joinSentences(
      splitMarkdownSentences(next).filter(
        (part) =>
          !/not a mechanical(?: design| engineering| engineer)/i.test(part) &&
          !/\b(?:don't|do not|doesn't|we never)\s+do mechanical/i.test(part),
      ),
    );
  }
  next = stripUnsaidDetails(next, question);
  next = rewriteShopWording(next, question);
  next = collapseDoubledWords(next);
  next = stripGuardWording(next);
  next = stripBannedFreeSentences(next);
  next = keepToOneQuestion(next);
  next = polishReplySentences(next);
  next = stripIndustryQuestionWhenKnown(next, question);
  next = stripUnaskedPriceSentences(next, question);
  next = applyRotatedClosing(next, closingSeed, usedClosings, question);
  if (endsWithQuestion(next)) {
    next = capReplyLength(stripCtaAfterQuestion(next, question), CHAT_MAX_SENTENCES);
  } else {
    next = capReplyLength(next, CHAT_MAX_SENTENCES);
  }
  return next || unknownReply();
}
