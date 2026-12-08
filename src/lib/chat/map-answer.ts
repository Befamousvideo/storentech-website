import { CHAT_BOOK_CTA, CHAT_INTERVIEW_CTA } from "@/lib/chat/public-flag";
import { site } from "@/lib/site";

export const MAP_PRICE_LINE = `AI Opportunity Maps start at ${site.prices.analysisTypical}.`;

export const MAP_WHAT_SENTENCE_1 =
  "Each Map includes an Automation ROI Analysis: the AI Opportunity Map is a comprehensive deep-dive report on your business — not a quick assessment or a generic checklist.";

export const MAP_WHAT_SENTENCE_2 =
  "A typical report identifies major cash and time savings and usually exceeds 40 pages, and you leave with where time and money are leaking and which automations pay back first.";

export const MAP_CTA_LINE = `Use "${CHAT_INTERVIEW_CTA}" or "${CHAT_BOOK_CTA}."`;

export const MAP_PRICE_THEN_CTA = `${MAP_PRICE_LINE} ${MAP_CTA_LINE}`;

export function canonicalMapReply() {
  return `${MAP_WHAT_SENTENCE_1} ${MAP_WHAT_SENTENCE_2} ${MAP_PRICE_THEN_CTA}`;
}

function splitSentences(text: string) {
  const one = text.replace(/\s+/g, " ").trim();
  if (!one) return [];
  return one.split(/(?<=[.!?])\s+/).filter((part) => part.length > 0);
}

function isCtaSentence(sentence: string) {
  return sentence.includes(CHAT_INTERVIEW_CTA) && sentence.includes(CHAT_BOOK_CTA);
}

function isPriceLikeSentence(sentence: string) {
  if (sentence === MAP_PRICE_LINE) return true;
  return (
    /\$/.test(sentence) ||
    /start at/i.test(sentence) ||
    /typically costs/i.test(sentence) ||
    /complimentary|typical fee/i.test(sentence) ||
    /do not publish other prices/i.test(sentence)
  );
}

export function isMapDefinitionQuestion(question: string) {
  const q = question.trim().toLowerCase().replace(/['’]/g, "'");
  if (!q) return false;
  if (/\b(how much|cost|price|fee|budget|pricing|retainers?)\b/.test(q)) return false;
  if (/\bautomation roi analysis\b/.test(q)) return true;
  if (/\bopportunity mapping\b/.test(q)) return true;
  if (
    /\b(what(?:'s| is)|whats|tell me about|explain|describe|define)\b/.test(q) &&
    /\b(?:an? |the |this |your )?(?:ai )?opportunity maps?\b/.test(q)
  ) {
    return true;
  }
  if (/\bwhat(?:'s| is|s) (?:the |this |an? )?(?:ai )?maps?\b/.test(q)) return true;
  return false;
}

export function ensureMapDefinitionShape(text: string) {
  const what = splitSentences(text).filter(
    (sentence) => !isCtaSentence(sentence) && !isPriceLikeSentence(sentence),
  );
  const filled = [...what, MAP_WHAT_SENTENCE_1, MAP_WHAT_SENTENCE_2].slice(0, 2);
  return `${filled[0]} ${filled[1]} ${MAP_PRICE_THEN_CTA}`;
}
