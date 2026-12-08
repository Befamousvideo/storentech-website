import { MAP_CTA_LINE, MAP_PRICE_LINE } from "@/lib/chat/map-answer";
import { site } from "@/lib/site";

export const CONVERSATION_FREE_LINE = "The 15-minute conversation is free.";
export const ONLY_CONVERSATION_FREE_LINE =
  "The 15-minute conversation is the only free step.";
export const CONSULT_PAID_LINE =
  "The 1-hour consult is paid, and we do not publish a consult price.";
export const CONSULT_ALSO_PAID_LINE =
  "The 1-hour consult is also paid, and we do not publish a consult price.";
export const BUILD_PAID_LINE =
  "Automation builds are paid and scoped after the AI Opportunity Map.";
export const BUILD_NO_PRICE_LINE = "We do not publish a build price.";

export function consultOfferReply() {
  return `${CONVERSATION_FREE_LINE} ${CONSULT_PAID_LINE} ${MAP_PRICE_LINE} ${MAP_CTA_LINE}`;
}

export function mapNotFreeReply() {
  return `The AI Opportunity Map is paid and starts at ${site.prices.analysisTypical}. ${ONLY_CONVERSATION_FREE_LINE} ${CONSULT_ALSO_PAID_LINE} ${MAP_CTA_LINE}`;
}

export function buildPaidReply() {
  return `${BUILD_PAID_LINE} ${BUILD_NO_PRICE_LINE} ${ONLY_CONVERSATION_FREE_LINE} ${MAP_CTA_LINE}`;
}

function mentionsConversation(text: string) {
  return /\b15[- ]minute\b/i.test(text) || /\bconversations?\b/i.test(text);
}

export function isBuildFreeQuestion(text: string) {
  return (
    /\bfree\b/i.test(text) &&
    /\b(automation\s+)?builds?\b/i.test(text) &&
    !mentionsConversation(text)
  );
}

export function isMapFreeQuestion(text: string) {
  if (mentionsConversation(text) || isBuildFreeQuestion(text)) return false;
  return (
    /\bfree\b/i.test(text) &&
    /\b(?:ai\s+)?(?:opportunity\s+)?maps?\b/i.test(text)
  );
}

export function isConsultFreeQuestion(text: string) {
  if (mentionsConversation(text) || isMapFreeQuestion(text) || isBuildFreeQuestion(text)) {
    return false;
  }
  return (
    /\bfree\s+(?:a\s+)?(?:1[- ]hour\s+)?consult(?:ation)?s?\b/i.test(text) ||
    /\bconsult(?:ation)?s?\b[^.?!]{0,40}\bfree\b/i.test(text) ||
    /\bfree\b[^.?!]{0,40}\bconsult(?:ation)?s?\b/i.test(text)
  );
}

export function isConsultPriceQuestion(text: string) {
  if (mentionsConversation(text) || /\bmaps?\b/i.test(text) || /\bbuilds?\b/i.test(text)) {
    return false;
  }
  return (
    /\b(how much|cost|price|fee|pricing)\b/i.test(text) &&
    /\bconsult(?:ation)?s?\b/i.test(text)
  );
}

export function offerLadderEntryId(question: string) {
  if (isBuildFreeQuestion(question)) return "build-paid";
  if (isMapFreeQuestion(question)) return "map-free";
  if (isConsultFreeQuestion(question) || isConsultPriceQuestion(question)) {
    return "consult-offer";
  }
  return null;
}

export function offerLadderReplyFor(question: string) {
  if (isBuildFreeQuestion(question)) return buildPaidReply();
  if (isMapFreeQuestion(question)) return mapNotFreeReply();
  if (isConsultFreeQuestion(question) || isConsultPriceQuestion(question)) {
    return consultOfferReply();
  }
  return null;
}

function withoutConversation(text: string) {
  return text.replace(/\b(?:free\s+)?15[- ]minute conversations?\b/gi, " ");
}

function leaksBuildFree(text: string) {
  const next = withoutConversation(text);
  return (
    /\bfree\s+(?:automation\s+)?builds?\b/i.test(next) ||
    /\b(?:automation\s+)?builds?\s+(?:is|are)\s+free\b/i.test(next)
  );
}

function leaksMapFree(text: string) {
  const next = withoutConversation(text);
  return (
    /\bfree\s+(?:ai\s+)?(?:opportunity\s+)?maps?\b/i.test(next) ||
    /\b(?:ai\s+)?(?:opportunity\s+)?maps?\s+(?:is|are)\s+free\b/i.test(next)
  );
}

function leaksConsultFree(text: string) {
  const next = withoutConversation(text);
  return (
    /\bfree\s+(?:a\s+)?(?:1[- ]hour\s+)?consult(?:ation)?s?\b/i.test(next) ||
    /\bconsult(?:ation)?s?\s+(?:is|are)\s+free\b/i.test(next) ||
    /\bfree consultations?\b/i.test(next)
  );
}

function leaksFreeCall(text: string) {
  const next = withoutConversation(text);
  return /\bfree\s+(?:intro\s+)?calls?\b/i.test(next);
}

export function leaksFreePaidOffer(text: string) {
  return (
    leaksBuildFree(text) ||
    leaksMapFree(text) ||
    leaksConsultFree(text) ||
    leaksFreeCall(text) ||
    /\bcomplimentary\s+(?:consult(?:ation)?s?|maps?|builds?|calls?)\b/i.test(
      withoutConversation(text),
    )
  );
}

function sentences(text: string) {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter((part) => part.length > 0);
}

function stripPublishedMapPrice(sentence: string) {
  return sentence
    .replace(/AI Opportunity Maps? start at \$1,000/gi, "")
    .replace(/which starts at \$1,000/gi, "")
    .replace(/starts at \$1,000/gi, "")
    .replace(/is paid and starts at \$1,000/gi, "");
}

export function hasConsultPrice(text: string) {
  return sentences(text).some((sentence) => {
    if (!/\$\s?\d/.test(sentence) || !/\bconsult(?:ation)?s?\b/i.test(sentence)) {
      return false;
    }
    return /\$\s?\d/.test(stripPublishedMapPrice(sentence));
  });
}

export function hasBuildPrice(text: string) {
  return sentences(text).some((sentence) => {
    if (!/\$\s?\d/.test(sentence) || !/\bbuilds?\b/i.test(sentence)) return false;
    return /\$\s?\d/.test(stripPublishedMapPrice(sentence));
  });
}

export function rewriteOfferLadderLeak(text: string) {
  if (leaksBuildFree(text) || hasBuildPrice(text)) return buildPaidReply();
  if (leaksMapFree(text)) return mapNotFreeReply();
  return consultOfferReply();
}
