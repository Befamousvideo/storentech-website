import { MAP_CTA_LINE, MAP_PRICE_LINE } from "@/lib/chat/map-answer";

export const CONVERSATION_FREE_LINE = "The 15-minute call is free.";
export const ONLY_CONVERSATION_FREE_LINE =
  "The 15-minute call is the only free step.";
export const CONSULT_OPTIONAL_LINE =
  "You can book a paid 1-hour consult to talk it through in depth, or skip it and go straight to the Map.";
export const CONSULT_PAID_LINE = CONSULT_OPTIONAL_LINE;
export const MAP_PAID_LINE = "The AI Opportunity Map is paid.";
export const BUILD_PAID_LINE =
  "Automation builds are paid and scoped after the AI Opportunity Map.";
export const BUILD_NO_PRICE_LINE = "We do not publish a build price.";
export const GET_STARTED_LINE_1 = "Work starts with a free 15-minute call.";
export const GET_STARTED_LINE_2 =
  "Next is an AI Opportunity Map, and AI Opportunity Maps start at $1,000.";
export const GET_STARTED_LINE_3 =
  "Then we build the automations that pay back first, paid and scoped from the Map.";
export const SERVICES_ANSWER =
  "StorenTech AI helps small and mid-size service businesses automate the work that leaks time or revenue: missed calls, slow follow-up, booking, and admin grind. After the free 15-minute call, the first paid step is an AI Opportunity Map so we rank what to build first. After that, builds can include voice agents, website chat, CRM and follow-up automation, and private or local AI when privacy matters.";

export function consultOfferReply() {
  return `${CONVERSATION_FREE_LINE} ${CONSULT_OPTIONAL_LINE} ${MAP_PRICE_LINE} ${MAP_CTA_LINE}`;
}

export function mapNotFreeReply() {
  return `${MAP_PAID_LINE} ${MAP_PRICE_LINE} You can skip the optional paid 1-hour consult after the free 15-minute call. ${MAP_CTA_LINE}`;
}

export function buildPaidReply() {
  return `${BUILD_PAID_LINE} ${BUILD_NO_PRICE_LINE} ${ONLY_CONVERSATION_FREE_LINE} ${MAP_CTA_LINE}`;
}

export function getStartedReply() {
  return `${GET_STARTED_LINE_1} ${GET_STARTED_LINE_2} ${GET_STARTED_LINE_3} ${MAP_CTA_LINE}`;
}

export function bookCallReply() {
  return `That button books a free 15-minute call. That is the first step. The paid 1-hour consult is optional, and you can skip it. ${MAP_CTA_LINE}`;
}

function mentionsFifteenMinute(text: string) {
  return /\b15[- ]minute\b/i.test(text);
}

export function isBuildFreeQuestion(text: string) {
  return (
    /\bfree\b/i.test(text) &&
    /\b(automation\s+)?builds?\b/i.test(text) &&
    !mentionsFifteenMinute(text)
  );
}

export function isMapFreeQuestion(text: string) {
  if (mentionsFifteenMinute(text) || isBuildFreeQuestion(text)) return false;
  return (
    /\bfree\b/i.test(text) &&
    /\b(?:ai\s+)?(?:opportunity\s+)?maps?\b/i.test(text)
  );
}

export function isConsultFreeQuestion(text: string) {
  if (mentionsFifteenMinute(text) || isMapFreeQuestion(text) || isBuildFreeQuestion(text)) {
    return false;
  }
  return (
    /\bfree\s+(?:a\s+)?(?:1[- ]hour\s+)?consult(?:ation)?s?\b/i.test(text) ||
    /\bconsult(?:ation)?s?\b[^.?!]{0,40}\bfree\b/i.test(text) ||
    /\bfree\b[^.?!]{0,40}\bconsult(?:ation)?s?\b/i.test(text)
  );
}

export function isConsultPriceQuestion(text: string) {
  if (mentionsFifteenMinute(text) || /\bmaps?\b/i.test(text) || /\bbuilds?\b/i.test(text)) {
    return false;
  }
  return (
    /\b(how much|cost|price|fee|pricing)\b/i.test(text) &&
    /\bconsult(?:ation)?s?\b/i.test(text)
  );
}

export function isConsultRequiredQuestion(text: string) {
  const q = text.trim().toLowerCase().replace(/['’]/g, "'");
  return (
    /\bhave to (do|book) (the |a )?consult/.test(q) ||
    /\bconsult first\b/.test(q) ||
    /\bskip (the |a )?consult/.test(q) ||
    /\bdo i need (the |a )?consult/.test(q)
  );
}

export function isGetStartedQuestion(text: string) {
  const q = text.trim().toLowerCase().replace(/['’]/g, "'");
  if (
    isMapFreeQuestion(text) ||
    isBuildFreeQuestion(text) ||
    isConsultFreeQuestion(text) ||
    isConsultPriceQuestion(text) ||
    isConsultRequiredQuestion(text) ||
    isBookCallQuestion(text)
  ) {
    return false;
  }
  if (/\bhow do i get started\b/.test(q)) return true;
  if (/\bwhat(?:'s| is) the first step\b/.test(q)) return true;
  if (/\bhow does working with/.test(q)) return true;
  if (/\bhow do i start\b/.test(q) && !/\bmap\b/.test(q)) return true;
  if (/\bhow (does|do) (it|we) start\b/.test(q)) return true;
  return false;
}

export function isBookCallQuestion(text: string) {
  const q = text.trim().toLowerCase().replace(/['’]/g, "'");
  return (
    /\bwhat does book a call book\b/.test(q) ||
    /\bwhat does (the )?(book a call|booking) button book\b/.test(q) ||
    /\bwhat does book a free 15[- ]minute call book\b/.test(q)
  );
}

export function offerLadderEntryId(question: string) {
  if (isBookCallQuestion(question)) return "book-call";
  if (isGetStartedQuestion(question)) return "how-it-works";
  if (isBuildFreeQuestion(question)) return "build-paid";
  if (isMapFreeQuestion(question)) return "map-free";
  if (
    isConsultFreeQuestion(question) ||
    isConsultPriceQuestion(question) ||
    isConsultRequiredQuestion(question)
  ) {
    return "consult-offer";
  }
  return null;
}

export function offerLadderReplyFor(question: string) {
  if (isBookCallQuestion(question)) return bookCallReply();
  if (isGetStartedQuestion(question)) return getStartedReply();
  if (isBuildFreeQuestion(question)) return buildPaidReply();
  if (isMapFreeQuestion(question)) return mapNotFreeReply();
  if (
    isConsultFreeQuestion(question) ||
    isConsultPriceQuestion(question) ||
    isConsultRequiredQuestion(question)
  ) {
    return consultOfferReply();
  }
  return null;
}

function withoutFifteenMinute(text: string) {
  return text.replace(/\b(?:free\s+)?15[- ]minute (?:conversations?|calls?)\b/gi, " ");
}

function leaksBuildFree(text: string) {
  const next = withoutFifteenMinute(text);
  return (
    /\bfree\s+(?:automation\s+)?builds?\b/i.test(next) ||
    /\b(?:automation\s+)?builds?\s+(?:is|are)\s+free\b/i.test(next)
  );
}

function leaksMapFree(text: string) {
  const next = withoutFifteenMinute(text);
  return (
    /\bfree\s+(?:ai\s+)?(?:opportunity\s+)?maps?\b/i.test(next) ||
    /\b(?:ai\s+)?(?:opportunity\s+)?maps?\s+(?:is|are)\s+free\b/i.test(next)
  );
}

function leaksConsultFree(text: string) {
  const next = withoutFifteenMinute(text);
  return (
    /\bfree\s+(?:a\s+)?(?:1[- ]hour\s+)?consult(?:ation)?s?\b/i.test(next) ||
    /\bconsult(?:ation)?s?\s+(?:is|are)\s+free\b/i.test(next) ||
    /\bfree consultations?\b/i.test(next)
  );
}

function leaksFreeCall(text: string) {
  const next = withoutFifteenMinute(text);
  return /\bfree\s+(?:intro\s+)?calls?\b/i.test(next);
}

export function leaksFreePaidOffer(text: string) {
  return (
    leaksBuildFree(text) ||
    leaksMapFree(text) ||
    leaksConsultFree(text) ||
    leaksFreeCall(text) ||
    /\bcomplimentary\s+(?:consult(?:ation)?s?|maps?|builds?|calls?)\b/i.test(
      withoutFifteenMinute(text),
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

export function mapCalledFirstStep(text: string) {
  return sentences(text).some((sentence) => {
    if (/\bnever (?:call|say|write)\b/i.test(sentence) || /\bdo not call\b/i.test(sentence)) {
      return false;
    }
    const hasMap =
      /\b(?:ai )?opportunity maps?\b/i.test(sentence) || /\bthe maps?\b/i.test(sentence);
    if (!hasMap) return false;
    const withoutAllowed = sentence.replace(/\bfirst paid step\b/gi, "");
    return /\b(?:paid )?first step\b/i.test(withoutAllowed);
  });
}

export function rewriteMapFirstStep(text: string) {
  return text
    .replace(
      /\bthe usual first step is a paid AI Opportunity Map\b/gi,
      "after the free 15-minute call, the first paid step is an AI Opportunity Map",
    )
    .replace(
      /\bthe first step is a paid AI Opportunity Map\b/gi,
      "after the free 15-minute call, the first paid step is an AI Opportunity Map",
    )
    .replace(
      /\bon this site the paid first step is the AI Opportunity Map\b/gi,
      "After the free 15-minute call, the first paid step is an AI Opportunity Map",
    )
    .replace(
      /\bthe paid first step is (?:the |an )?AI Opportunity Map\b/gi,
      "the first paid step is an AI Opportunity Map",
    )
    .replace(
      /\b(?:an |the )?AI Opportunity Map is the (?:usual )?paid first step\b/gi,
      "the AI Opportunity Map is the first paid step after the free 15-minute call",
    )
    .replace(/\bpaid first step\b/gi, "first paid step");
}
