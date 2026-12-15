import { MAP_CTA_LINE, MAP_PRICE_LINE } from "@/lib/chat/map-answer";
import { splitVisitorQuestions } from "@/lib/chat/questions";

export const MAP_PAID_LINE = "The AI Opportunity Map is paid.";
export const BUILD_PAID_LINE =
  "Automation builds are paid and scoped after the AI Opportunity Map.";
export const BUILD_NO_PRICE_LINE = "We do not publish a build price.";
export const GET_STARTED_LINE_1 =
  "Book a call so Vincent can learn about your business.";
export const GET_STARTED_LINE_2 =
  "Next is an AI Opportunity Map, and AI Opportunity Maps start at $1,000.";
export const GET_STARTED_LINE_3 =
  "Then we build the automations that pay back first, scoped from the Map.";
export const CALL_TALK_LINE =
  "Book a call to talk through your business.";
export const MAP_PAID_WITH_PRICE_LINE =
  "The AI Opportunity Map is paid, and AI Opportunity Maps start at $1,000.";
export const BUILDS_SCOPED_LINE = "Automation builds are scoped from the Map.";
export const SERVICES_ANSWER =
  "StorenTech AI finds where a small business loses missed calls, slow lead follow-up, and admin hours, then builds the voice agent, website chat, booking, ops automation, or Continuous Business Intelligence (CBI) for competitive and market intelligence. The first paid step is an AI Opportunity Map so we rank those leaks for your shop. After the Map we can add website chat, sales follow-up, website builds, monthly AI support, and CBI scoped from that ranking.";
export const CRE_HELP_ANSWER =
  "StorenTech helps commercial real estate firms with missed listing and tour inquiries, website chat, and lead follow-up, plus an AI logic engine that analyzes buy and sell opportunities. That engine is tied to Continuous Business Intelligence (CBI) for competitive and market intelligence. The AI Opportunity Map decides what the analysis covers.";

export const MANUFACTURING_HELP_ANSWER =
  "If your team is juggling RFQs, drawings, and order-status pings, StorenTech can take RFQ and quote intake, search specs, drawings, and SOP documents, answer order-status questions, and run supplier and competitor intelligence through Continuous Business Intelligence (CBI). The first paid step is an AI Opportunity Map so we rank which of those pays back first.";

export const MECHANICAL_DESIGN_ANSWER =
  "For manufacturing and engineering teams we take RFQ and quote intake, search specs, drawings, and SOP documents, answer order-status questions, and run supplier and competitor intelligence through Continuous Business Intelligence (CBI). We are not a mechanical design or mechanical engineering shop.";
export const TIMELINE_ANSWER =
  "The AI Opportunity Map is written once we have your numbers, then we build the first automation, such as missed-call coverage, follow-up, booking, or website chat, from that ranking. Typical first builds go live in a few weeks after the Map. Book a call.";

export function getStartedReply() {
  return `${GET_STARTED_LINE_1} ${GET_STARTED_LINE_2} ${GET_STARTED_LINE_3} ${MAP_CTA_LINE}`;
}

export function callTalkReply() {
  return `${CALL_TALK_LINE} The AI Opportunity Map is the first paid step. ${BUILDS_SCOPED_LINE} ${MAP_CTA_LINE}`;
}

export function bookCallReply() {
  return callTalkReply();
}

export function mapNotFreeReply() {
  return `${MAP_PAID_LINE} ${MAP_PRICE_LINE} ${BUILDS_SCOPED_LINE} ${MAP_CTA_LINE}`;
}

export function buildPaidReply() {
  return `${BUILD_PAID_LINE} ${BUILD_NO_PRICE_LINE} ${MAP_CTA_LINE}`;
}

export function isBuildFreeQuestion(text: string) {
  return /\bfree\b/i.test(text) && /\b(automation\s+)?builds?\b/i.test(text);
}

export function isMapFreeQuestion(text: string) {
  if (isBuildFreeQuestion(text)) return false;
  return (
    /\bfree\b/i.test(text) &&
    /\b(?:ai\s+)?(?:opportunity\s+)?maps?\b/i.test(text)
  );
}

export function isCallOrConsultQuestion(text: string) {
  const q = text.trim().toLowerCase().replace(/['’]/g, "'");
  if (isMapFreeQuestion(text) || isBuildFreeQuestion(text) || isGetStartedQuestion(text)) {
    return false;
  }
  if (/\bconsult(?:ation)?s?\b/.test(q)) {
    if (
      /\b(leads?|no-?shows?|qualification)\b/.test(q) &&
      !/\b(free|how much|cost|price|fee|first|skip|have to|offer a)\b/.test(q)
    ) {
      return false;
    }
    if (
      /\bbook (me |us )?(an? )?(appointment|consultation|call|meeting)\b/.test(q) &&
      /\b(next week|tomorrow|today|calendar|appointment|available)\b/.test(q)
    ) {
      return false;
    }
    return /\b(free|how much|cost|price|fee|first|skip|required|have to|offer a)\b/.test(q);
  }
  if (/\bwhat does book a call book\b/.test(q)) return true;
  if (/\bwhat does (the )?(book a call|booking) button book\b/.test(q)) return true;
  if (/\b15[- ]minute\b/.test(q)) return true;
  if (/\b1[- ]hour\b/.test(q)) return true;
  if (/\bis (the |a |this )?calls? free\b/.test(q)) return true;
  if (/\bfree\b/.test(q) && /\bcalls?\b/.test(q)) return true;
  return false;
}

export function isConsultFreeQuestion(text: string) {
  return isCallOrConsultQuestion(text);
}

export function isConsultPriceQuestion(text: string) {
  return isCallOrConsultQuestion(text);
}

export function isConsultRequiredQuestion(text: string) {
  return isCallOrConsultQuestion(text);
}

export function isGetStartedQuestion(text: string) {
  const q = text.trim().toLowerCase().replace(/['’]/g, "'");
  if (isMapFreeQuestion(text) || isBuildFreeQuestion(text)) return false;
  if (/\bhow do i get started\b/.test(q)) return true;
  if (/\bwhat(?:'s| is) the first step\b/.test(q)) return true;
  if (/\bhow does working with/.test(q)) return true;
  if (/\bhow do i start\b/.test(q) && !/\bmap\b/.test(q)) return true;
  if (/\bhow (does|do) (it|we) start\b/.test(q)) return true;
  if (/\bhow does it work\b/.test(q)) return true;
  return false;
}

export function isWholeGetStartedQuestion(text: string) {
  if (!isGetStartedQuestion(text)) return false;
  if (splitVisitorQuestions(text).length >= 2) return false;
  const q = text.trim();
  if (
    /\b(?:i own|i run|we run|we own|we(?:'re| are) a|dental|hvac|law firm|mfg|manufactur)\b/i.test(
      q,
    ) &&
    !/^(how do i get started|how does it work|how does working with|what(?:'s| is) the first step)/i.test(
      q,
    )
  ) {
    return false;
  }
  return true;
}

export function isBookCallQuestion(text: string) {
  return isCallOrConsultQuestion(text);
}

export function offerLadderEntryId(question: string) {
  if (isWholeGetStartedQuestion(question)) return "how-it-works";
  if (isBuildFreeQuestion(question)) return "build-paid";
  if (isMapFreeQuestion(question)) return "map-free";
  if (isCallOrConsultQuestion(question)) return "consult-offer";
  return null;
}

export function isMechanicalDesignQuestion(text: string) {
  return /\bmechanical\s+(design|engineering|engineer)\b/i.test(text);
}

export function isManufacturingQuestion(text: string) {
  if (isMechanicalDesignQuestion(text)) return false;
  return /\bmanufactur/i.test(text);
}

export function manufacturingHelpReply() {
  return `${MANUFACTURING_HELP_ANSWER} ${MAP_CTA_LINE}`;
}

export function mechanicalDesignReply() {
  return `${MECHANICAL_DESIGN_ANSWER} ${MAP_CTA_LINE}`;
}

export function offerLadderReplyFor(question: string) {
  if (isWholeGetStartedQuestion(question)) return getStartedReply();
  if (isBuildFreeQuestion(question)) return buildPaidReply();
  if (isMapFreeQuestion(question)) return mapNotFreeReply();
  if (isCallOrConsultQuestion(question)) return callTalkReply();
  if (isMechanicalDesignQuestion(question)) return mechanicalDesignReply();
  return null;
}

export function leaksBannedOfferCopy(text: string) {
  if (/\bconsult(?:ation)?s?\b/i.test(text)) return true;
  if (/\b1[- ]hour\b/i.test(text)) return true;
  if (/\b15[- ]minute\b/i.test(text)) return true;
  if (/\bcomplimentary\b/i.test(text)) return true;
  const withoutNegation = text.replace(/\b(?:not|never)\s+free\b/gi, " ");
  return /\bfree\b/i.test(withoutNegation);
}

export function leaksFreePaidOffer(text: string) {
  return leaksBannedOfferCopy(text);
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
  if (
    isBuildFreeQuestion(text) ||
    hasBuildPrice(text) ||
    (/\bbuilds?\b/i.test(text) && /\bfree\b/i.test(text))
  ) {
    return buildPaidReply();
  }
  if (isMapFreeQuestion(text) || (/\bmaps?\b/i.test(text) && /\bfree\b/i.test(text))) {
    return mapNotFreeReply();
  }
  return callTalkReply();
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
      "the first paid step is an AI Opportunity Map",
    )
    .replace(
      /\bthe first step is a paid AI Opportunity Map\b/gi,
      "the first paid step is an AI Opportunity Map",
    )
    .replace(
      /\bon this site the paid first step is the AI Opportunity Map\b/gi,
      "The first paid step is an AI Opportunity Map",
    )
    .replace(
      /\bthe paid first step is (?:the |an )?AI Opportunity Map\b/gi,
      "the first paid step is an AI Opportunity Map",
    )
    .replace(
      /\b(?:an |the )?AI Opportunity Map is the (?:usual )?paid first step\b/gi,
      "the AI Opportunity Map is the first paid step",
    )
    .replace(/\bpaid first step\b/gi, "first paid step")
    .replace(/\bafter the free 15[- ]minute call,?\s*/gi, "");
}
