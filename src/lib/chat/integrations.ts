import {
  joinSentences,
  splitMarkdownSentences,
} from "@/lib/chat/sentences";

const TOOL_NAMES = [
  "costar",
  "mls",
  "jobboss",
  "job boss",
  "clio",
  "servicetitan",
  "shopify",
  "hubspot",
  "salesforce",
  "quickbooks",
  "calendly",
  "excel",
  "gorgias",
  "jobber",
  "housecall pro",
  "housecall",
];

const TOOL_RE = new RegExp(
  `\\b(?:${TOOL_NAMES.map((name) => name.replace(/\s+/g, "\\s+")).join("|")})\\b`,
  "i",
);

/** Connect/integrate/sync/pull — not “work with”. */
const CONNECT_RE =
  /\b(?:connect(?:s|ed|ion)?|integrate|integration|pull(?:s|ing)?|sync(?:s|ed|ing)?|plug(?:\s+|-)?in|compatible|directly into|straight into)\b/i;

const TOOL_PROMISE_RE =
  /\b(?:straight into|directly into|feed(?:s|ing)? straight into|pulling data from|pulls data from|pairs cleanly|connects well|connects cleanly|connects directly|using your [\w. ]{1,40} data)\b/i;

/** Destinations that count as a connection promise even without a product name. */
const GENERIC_CONNECT_DEST_RE =
  /\b(?:straight into|directly into)\s+(?:the\s+|your\s+)?(?:(?:basic|current|existing|own)\s+)?(?:system|crm|erp|portal|practice management|scheduling system|scheduling software)\b/i;

/** Visitor-safe product names the Title Case name filter must not rewrite. */
export const PRODUCT_SAFE_NAMES = [
  "CoStar",
  "MLS",
  "JobBOSS",
  "Clio",
  "ServiceTitan",
  "Shopify",
  "HubSpot",
  "Salesforce",
  "QuickBooks",
  "Calendly",
  "Excel",
  "Gorgias",
  "Jobber",
  "Housecall Pro",
] as const;

export const BRIDGE_SENTENCE =
  "Some stacks connect cleanly, some need a small bridge, and the AI Opportunity Map decides what connects.";

export const BRIDGE_REPLY =
  "Some stacks connect cleanly, some need a small bridge. The AI Opportunity Map decides what connects. Where does staff re-enter data today: leads, booking, or follow-up?";

export const CASE_STATUS_REPLY =
  "A voice agent or website chat can answer routine case-status questions for your clients, cutting down those calls without replacing your team. Some stacks connect cleanly, some need a small bridge, and the AI Opportunity Map decides what connects. What's the biggest time sink on these status calls right now?";

export const SHOPIFY_WORK_REPLY =
  "Yes. StorenTech can help Shopify stores with after-hours questions, abandoned-cart follow-up, and staff-reviewed chat. Which of those eats the most staff time?";

export function isConnectQuestion(text: string) {
  return CONNECT_RE.test(text) || /\bpull(?:s|ing)?\b/i.test(text);
}

export function isNamedToolQuestion(text: string) {
  const q = text.trim();
  if (!TOOL_RE.test(q)) return false;
  TOOL_RE.lastIndex = 0;
  return isConnectQuestion(q);
}

export function mentionsNamedTool(text: string) {
  const hit = TOOL_RE.test(text);
  TOOL_RE.lastIndex = 0;
  return hit;
}

export function isCaseStatusQuestion(text: string) {
  const q = text.toLowerCase();
  return (
    /\bcase[- ]status\b/.test(q) ||
    /\bstatus updates?\b/.test(q) ||
    /\bstatus calls?\b/.test(q) ||
    /\bclients keep calling for (?:case[- ]?)?status\b/.test(q)
  );
}

export function isWorkWithIndustryQuestion(text: string) {
  const q = text.toLowerCase();
  if (!/\b(?:do you |can you )?work with\b/.test(q)) return false;
  if (isConnectQuestion(text)) return false;
  return true;
}

export function isShopifyWorkWithQuestion(text: string) {
  return isWorkWithIndustryQuestion(text) && /\bshopify\b/i.test(text);
}

function isConnectPromiseSentence(sentence: string) {
  if (GENERIC_CONNECT_DEST_RE.test(sentence)) return true;
  GENERIC_CONNECT_DEST_RE.lastIndex = 0;
  if (!TOOL_PROMISE_RE.test(sentence)) return false;
  TOOL_PROMISE_RE.lastIndex = 0;
  if (mentionsNamedTool(sentence)) return true;
  return /\b(?:straight into|directly into)\b/i.test(sentence) &&
    /\b(?:your system|crm|erp|portal|practice management|scheduling system)\b/i.test(
      sentence,
    );
}

/** Swap connect promises (named tool or generic system) for the bridge sentence. */
export function rewriteNamedToolPromises(text: string) {
  const parts = splitMarkdownSentences(text);
  if (parts.length === 0) return text;
  let swapped = false;
  const next: string[] = [];
  for (const part of parts) {
    if (isConnectPromiseSentence(part)) {
      if (!swapped) next.push(BRIDGE_SENTENCE);
      swapped = true;
      continue;
    }
    next.push(part);
  }
  return swapped ? joinSentences(next) : text;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Drop tools and headcounts the visitor has not named in this conversation. */
export function stripUnsaidDetails(reply: string, userText: string) {
  const blob = userText.toLowerCase();
  let next = reply;
  for (const tool of PRODUCT_SAFE_NAMES) {
    const re = new RegExp(`\\b${escapeRegExp(tool)}\\b`, "gi");
    if (!re.test(next)) continue;
    re.lastIndex = 0;
    if (re.test(userText)) continue;
    re.lastIndex = 0;
    next = joinSentences(
      splitMarkdownSentences(next).flatMap((part) => {
        re.lastIndex = 0;
        if (!re.test(part)) return [part];
        re.lastIndex = 0;
        const swapped = part.replace(re, "your current tools");
        if (/your current tools/i.test(swapped) && /your current tools/i.test(part)) {
          return [part];
        }
        return swapped.trim() ? [swapped] : [];
      }),
    );
  }
  next = next.replace(
    /\b(\d+)[- ](?:person|people|employees?)\b/gi,
    (match, digits: string) => {
      if (new RegExp(`\\b${digits}\\b`).test(blob)) return match;
      return "";
    },
  );
  return collapseArticles(next);
}

function collapseArticles(text: string) {
  return text
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\b(a|an)\s+\1\b/gi, "$1")
    .replace(/\ba\s+an\b/gi, "an")
    .replace(/\ban\s+a\b/gi, "a")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}
