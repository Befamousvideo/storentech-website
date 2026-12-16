import { isCallbackRequest } from "@/lib/chat/callback";
import { isMapDefinitionQuestion } from "@/lib/chat/map-answer";
import {
  isAccountingAutomateQuestion,
  isBuildFreeQuestion,
  isCallOrConsultQuestion,
  isGetStartedQuestion,
  isMapFreeQuestion,
  isMechanicalDesignQuestion,
  isPriceAndTimingQuestion,
} from "@/lib/chat/offer-ladder";
import { splitVisitorQuestions } from "@/lib/chat/questions";

type HistoryTurn = {
  role: "user" | "assistant";
  content: string;
};

export type Industry =
  | "manufacturing"
  | "cre"
  | "law"
  | "dental"
  | "hvac"
  | "retail"
  | "accounting"
  | "generic";

const FIRST_QUESTION: Record<Industry, string> = {
  manufacturing:
    "Great, manufacturing is a good fit for this. About how many people or plants do you run?",
  cre: "Glad you reached out. Are you a brokerage, an owner, or an investor?",
  law: "A law firm is a good fit to talk through. How many attorneys and staff?",
  dental: "Happy to help a dental office. How many locations and front-desk staff?",
  hvac: "HVAC is a good fit. How many techs and office staff?",
  retail: "A retail shop is a good place to start. How many stores, and do you sell online too?",
  accounting: "An accounting firm is a good fit. How many staff, and how seasonal is the work?",
  generic: "Happy to help. About how many people work there?",
};

const NEXT_QUESTION: Record<Industry, string[]> = {
  manufacturing: [
    "Where do quotes or RFQs slow down: intake, routing, or follow-up?",
    "What do you use today for orders and accounting?",
  ],
  cre: [
    "Where do inquiries or deals stall: missed calls, slow follow-up, or deal screening?",
    "What CRM or listing tools do you use now?",
  ],
  law: [
    "What happens to calls and web inquiries after hours?",
    "What practice management or intake tools do you use?",
  ],
  dental: [
    "Where do patients slip: missed calls, no-shows, or unscheduled treatment?",
    "What scheduling or practice software do you use?",
  ],
  hvac: [
    "What happens when a no-heat or no-cool call comes in after hours or while techs are on jobs?",
    "What dispatch or field-service software do you use?",
  ],
  retail: [
    "Which questions or follow-ups eat the most staff time?",
    "What point-of-sale, ecommerce or support tools do you use?",
  ],
  accounting: [
    "Where does the team lose time: intake, chasing documents, or reminders?",
    "What do you use for client documents and practice management?",
  ],
  generic: [
    "Where does work pile up most right now?",
    "What tools do you use today?",
  ],
};

const EXAMPLE_FOR: Record<Industry, string> = {
  manufacturing:
    "For a shop like yours, quote intake and order-status answers are a common first win.",
  cre: "For a CRE firm, catching missed listing inquiries is a common first win.",
  law: "For a law firm, after-hours intake with a staff handoff is a common first win.",
  dental: "For a dental office, missed-call coverage and appointment reminders are a common first win.",
  hvac: "For an HVAC company, after-hours no-heat intake is a common first win.",
  retail:
    "For a store that sells online and in person, after-hours product questions are a common first win.",
  accounting:
    "For a CPA firm, StorenTech can help with after-hours intake, document collection, and missing-item reminders.",
  generic: "A common first win is covering missed calls and slow follow-up.",
};

function creRoleOf(text: string): "brokerage" | "owner" | "investor" | null {
  const q = text.toLowerCase();
  if (/\binvestors?\b/.test(q)) return "investor";
  if (/\bbrokerage\b|\bbrokers?\b/.test(q)) return "brokerage";
  if (/\bowners?\b/.test(q) && !/\bbusiness owner\b/.test(q)) return "owner";
  return null;
}

function creRoleForReply(question: string, blob: string) {
  return creRoleOf(question) ?? creRoleOf(blob);
}

function exampleFor(industry: Industry, question: string, blob: string) {
  if (industry !== "cre") return EXAMPLE_FOR[industry];
  const role = creRoleForReply(question, blob);
  if (role === "investor") {
    return "For a CRE investor, screening deals and catching missed listing inquiries are a common first win.";
  }
  if (role === "brokerage") {
    return "For a brokerage, catching missed listing inquiries and follow-up are a common first win.";
  }
  if (role === "owner") {
    return "For a CRE owner, catching missed listing and tenant inquiries is a common first win.";
  }
  return EXAMPLE_FOR.cre;
}

/** First-turn fallback used in copy-rule scans. */
export const DISCOVERY_REPLY = FIRST_QUESTION.generic;

const BUSINESS_INTRO_RE =
  /\b(?:i own|i run|we run|we own|we operate|we manage|i['’]m an?|i am an?|we['’]re an?|we are an?|i have (?:a |an )?.{0,40}\b(?:office|practice|company|shop|firm|restaurant|brokerage)|(?:my|our) (?:(?:mfg|manufacturing) (?:company|shop|firm|practice|office|team|business)|(?:company|shop|firm|practice|office|team)))\b/i;

const DETAILS_RE =
  /\b(?:employees?|headcount|people|staff|agents?|team of|\d+\s+(?:people|employees|staff|locations?|plants?|techs?|agents?)|bottleneck|missed calls?|quoting|quotes|rfqs?|estimates?|reminders?|we use|using|hubspot|quickbooks|jobber|excel|jobboss|clio|servicetitan|shopify|costar|portal|scheduling(?: system)?|tools?|order updates?|dispatchers?|emergency|voicemail|after[- ]hours|after we close|don['’]?t show(?: up)?|stock|follow[- ]?ups?|follows?\s+up|listing inquir(?:y|ies)|unscheduled treatment|no-heat|lead routing|reactivation|insurance|no-shows?|confidential|client data|busy season|seasonal|tax season|slammed|tenant|maintenance|reservations?|catering|abandoned|bilingual|spanish|buy and sell|acquisitions?|deals?|paperwork|phones?|front desk)\b/i;

const PRODUCT_QUESTION_RE =
  /\?|\b(?:can (?:ai |you )?help|do you (?:write|do|offer|build|handle|work|integrate|connect|follow|analyze|pull|book|give)|what would|how would|where would|what can you|custom solutions|how do you protect|how much|how long)\b/i;

const INDUSTRY_ASK_RE =
  /\b(?:what kind of business|what industry|what type of (?:business|shop|firm|practice)|are you a (?:dental|law|hvac|retail|accounting|manufactur))\b/i;

export function industryOf(text: string): Industry {
  const q = text.toLowerCase();
  if (/\b(?:mfg|manufactur(?:ing|ers?)?|machine shop|plants?)\b/.test(q)) return "manufacturing";
  if (/\b(?:commercial real estate|\bcre\b|brokerage|listings?|properties)\b/.test(q)) {
    return "cre";
  }
  if (/\b(?:law firm|attorney|attorneys|legal)\b/.test(q)) return "law";
  if (/\b(?:dental|dentist|dentists)\b/.test(q)) return "dental";
  if (/\b(?:hvac|no-heat|no-cool)\b/.test(q)) return "hvac";
  if (/\b(?:retail|store|stores|shopify)\b/.test(q)) return "retail";
  if (/\b(?:accounting|accountant|cpa|tax season)\b/.test(q)) return "accounting";
  return "generic";
}

export function industryOfConversation(question: string, messages: HistoryTurn[]): Industry {
  const fromQuestion = industryOf(question);
  if (fromQuestion !== "generic") return fromQuestion;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const row = messages[i];
    if (row?.role !== "user") continue;
    const found = industryOf(row.content);
    if (found !== "generic") return found;
  }
  return "generic";
}

export function isDiscoveryReply(text: string) {
  const lower = text.toLowerCase();
  if (!/\?\s*$/.test(text.trim())) return false;
  return (
    /how many (?:people|plants|attorneys|techs|stores|locations|staff|agents)/i.test(lower) ||
    /brokerage, an owner, or an investor/i.test(lower) ||
    /where do (?:quotes or rfqs|inquiries or deals|patients|work)/i.test(lower) ||
    /what happens (?:to calls|when a no-heat)/i.test(lower) ||
    /what (?:do you use|crm or listing|practice management|scheduling|dispatch|point-of-sale)/i.test(
      lower,
    ) ||
    /where does (?:the team lose time|work pile up)/i.test(lower) ||
    /which questions or follow-ups/i.test(lower)
  );
}

export function asksIndustryAgain(text: string) {
  return INDUSTRY_ASK_RE.test(text);
}

export function conversationHasDetails(messages: HistoryTurn[]) {
  return messages.some((row) => DETAILS_RE.test(row.content));
}

export function discoveryRoundCount(messages: HistoryTurn[]) {
  return messages.filter((row) => row.role === "assistant" && isDiscoveryReply(row.content))
    .length;
}

export function discoveryAlreadyAsked(messages: HistoryTurn[]) {
  return discoveryRoundCount(messages) >= 3;
}

export function isWhatWouldAiDoQuestion(text: string) {
  return /\b(?:what would ai do|where would ai help)\b/i.test(text);
}

function userBlob(question: string, messages: HistoryTurn[]) {
  return `${question} ${messages
    .filter((row) => row.role === "user")
    .map((row) => row.content)
    .join(" ")}`.toLowerCase();
}

function assistantAlreadyAsked(messages: HistoryTurn[], prompt: string) {
  const needle = prompt.slice(0, 48).toLowerCase();
  return messages.some(
    (row) => row.role === "assistant" && row.content.toLowerCase().includes(needle),
  );
}

function remainingDiscoveryQuestion(
  question: string,
  industry: Industry,
  messages: HistoryTurn[],
) {
  const blob = userBlob(question, messages);
  const [bottleneckQ, toolsQ] = NEXT_QUESTION[industry];
  const hasTools = hasToolsDetail(blob);
  const hasBottleneck = hasBottleneckDetail(blob);
  if (!hasBottleneck) {
    if (assistantAlreadyAsked(messages, bottleneckQ)) return null;
    return bottleneckQ;
  }
  if (!hasTools) {
    if (assistantAlreadyAsked(messages, toolsQ)) return null;
    return toolsQ;
  }
  return null;
}

function hasBottleneckDetail(blob: string) {
  return /\b(?:quotes?|rfqs?|estimates?|missed calls?|no-shows?|don['’]?t show|stock|follow-up|follows?\s+up|listing inquir|unscheduled treatment|no-heat|voicemail|paperwork|phones?|documents?|season(?:al)?|tax season|slammed|after[- ]hours|after we close)\b/.test(
    blob,
  );
}

function hasToolsDetail(blob: string) {
  return /\b(?:we use|using|hubspot|quickbooks|jobber|excel|jobboss|clio|servicetitan|shopify|costar|erp|software|scheduling system|portal)\b/.test(
    blob,
  );
}

export function reflectWhatWasSaid(question: string, industry: Industry): string {
  const q = question.toLowerCase();
  if (/\bestimates?\b/.test(q) && /\bfollow/i.test(q)) {
    return "Estimates going out with no follow-up is a leak.";
  }
  if (/\blisting inquir/.test(q) || (/\bweekend\b/.test(q) && /\binquir/.test(q))) {
    return "Weekend listing inquiries going unanswered is a leak.";
  }
  if (/\bfollow-up emails?\b/.test(q) || (/\bemails?\b/.test(q) && /\bfollow/.test(q))) {
    return "Follow-up emails that never go out are a leak.";
  }
  if (/\bno-heat\b/.test(q) && /\bvoicemail\b/.test(q)) {
    return "No-heat calls landing in voicemail is a leak.";
  }
  if (/\bunscheduled treatment\b/.test(q)) {
    return "Unscheduled treatment sitting on the books is a leak.";
  }
  if (/\bquotes?\b/.test(q) || /\brfqs?\b/.test(q)) {
    return industry === "manufacturing"
      ? "Quotes dragging is common in shops your size."
      : "Quotes dragging is a common leak.";
  }
  if (/\bno-shows?\b/.test(q) || /\bdon['’]?t show\b/.test(q)) {
    return "No-shows are a common leak for offices your size.";
  }
  if (/\bstock\b/.test(q) || /\bafter we close\b/.test(q)) {
    return "After-hours stock and hours questions are a common leak.";
  }
  if (/\b(?:seasonal|tax season|slammed)\b/.test(q)) {
    return "Seasonal spikes are a common crunch.";
  }
  if (
    /\bmiss(?:ed)? calls?\b/.test(q) ||
    /\bafter[- ]hours\b/.test(q) ||
    /\bfront desk\b/.test(q) ||
    /\bphones?\b/.test(q)
  ) {
    return "Missed calls like that are a common leak.";
  }
  if (/\bdocuments?\b/.test(q)) {
    return "Chasing documents is a common crunch for firms your size.";
  }
  if (/\bpaperwork\b/.test(q)) {
    return industry === "manufacturing"
      ? "Admin paperwork like that is a common drag in shops your size."
      : "Admin paperwork like that is a common drag.";
  }
  if (/\b\d+\s+locations?\b/.test(q)) {
    return "That many locations is a useful size to map.";
  }
  if (/\b\d+\s+techs?\b/.test(q)) {
    return "A team that size is a good place to start.";
  }
  if (/\b\d+\s+(?:employees?|people|plants?|agents?)\b/.test(q)) {
    return "A team that size is a good place to start.";
  }
  if (industry === "dental") return "A dental office is a good fit to talk through.";
  if (industry === "hvac") return "HVAC companies often feel that pinch first on after-hours calls.";
  if (industry === "accounting") {
    return "Accounting firms often feel that crunch in the front office.";
  }
  if (industry === "law") return "Law firms often feel that first on the phones.";
  if (industry === "manufacturing") {
    return "Shops your size often feel that first in the office.";
  }
  if (industry === "cre") return "That kind of real-estate workflow is a good fit to map.";
  if (industry === "retail") return "Retail stores often feel that after hours.";
  return "Got it — that's useful context.";
}

function isProductOrLadder(question: string) {
  if (isMechanicalDesignQuestion(question)) return true;
  if (isGetStartedQuestion(question) && splitVisitorQuestions(question).length < 2) {
    return true;
  }
  if (isMapFreeQuestion(question) || isBuildFreeQuestion(question)) return true;
  if (isCallOrConsultQuestion(question)) return true;
  if (isMapDefinitionQuestion(question)) return true;
  if (isCallbackRequest(question)) return true;
  if (isPriceAndTimingQuestion(question)) return true;
  if (isAccountingAutomateQuestion(question)) return true;
  return false;
}

export function isBusinessIntroWithoutDetails(question: string, messages: HistoryTurn[]) {
  if (isProductOrLadder(question)) return false;
  if (!BUSINESS_INTRO_RE.test(question) && !/^i run a/i.test(question)) return false;
  if (PRODUCT_QUESTION_RE.test(question)) return false;
  if (DETAILS_RE.test(question)) return false;
  if (conversationHasDetails(messages)) return false;
  if (discoveryAlreadyAsked(messages)) return false;
  return true;
}

function whatWouldAiDoReply(question: string, messages: HistoryTurn[]) {
  const industry = industryOfConversation(question, messages);
  const blob = userBlob(question, messages);
  const example = exampleFor(industry, question, blob);
  const sizeQ =
    industry === "cre"
      ? "About how many agents, owners, or staff?"
      : FIRST_QUESTION[industry];
  const hasSize =
    /\b(?:\d+\s+(?:people|employees?|staff|agents?|locations?|plants?|techs?|attorneys?)|headcount|team of|how many)\b/i.test(
      blob,
    );
  if (
    !hasSize &&
    !assistantAlreadyAsked(messages, sizeQ) &&
    !assistantAlreadyAsked(messages, FIRST_QUESTION[industry])
  ) {
    return `${example} ${sizeQ}`;
  }
  const nextQ = remainingDiscoveryQuestion(question, industry, messages);
  if (!nextQ || assistantAlreadyAsked(messages, nextQ)) {
    return `${example} What would you like to tackle first?`;
  }
  return `${example} ${nextQ}`;
}

export function discoveryReplyFor(question: string, messages: HistoryTurn[]) {
  const industry = industryOfConversation(question, messages);
  const round = discoveryRoundCount(messages);
  if (discoveryAlreadyAsked(messages)) return null;
  if (isWhatWouldAiDoQuestion(question) && !isAccountingAutomateQuestion(question)) {
    return whatWouldAiDoReply(question, messages);
  }
  if (isProductOrLadder(question)) return null;
  if (isBusinessIntroWithoutDetails(question, messages)) {
    if (round === 0) {
      if (industry === "cre" && creRoleOf(question)) {
        return "Glad you reached out. About how many agents, owners, or staff?";
      }
      return FIRST_QUESTION[industry];
    }
    return remainingDiscoveryQuestion(question, industry, messages);
  }
  const isStatement =
    (BUSINESS_INTRO_RE.test(question) ||
      /^i run a/i.test(question) ||
      DETAILS_RE.test(question) ||
      industry !== "generic") &&
    !PRODUCT_QUESTION_RE.test(question) &&
    !isGetStartedQuestion(question);
  if (isStatement && round < 3) {
    const nextQ = remainingDiscoveryQuestion(question, industry, messages);
    const reflect = reflectWhatWasSaid(question, industry);
    const blob = userBlob(question, messages);
    const [bottleneckQ, toolsQ] = NEXT_QUESTION[industry];
    if (!nextQ) {
      if (!hasBottleneckDetail(blob)) {
        if (assistantAlreadyAsked(messages, bottleneckQ)) {
          return `${reflect} What would you like to tackle first?`;
        }
        return `${reflect} ${bottleneckQ}`;
      }
      if (!hasToolsDetail(blob)) {
        if (assistantAlreadyAsked(messages, toolsQ)) {
          return `${reflect} ${exampleFor(industry, question, blob)} The AI Opportunity Map ranks what to build first.`;
        }
        return `${reflect} ${toolsQ}`;
      }
      return `${reflect} ${exampleFor(industry, question, blob)} The AI Opportunity Map ranks what to build first.`;
    }
    if (assistantAlreadyAsked(messages, nextQ)) return null;
    return `${reflect} ${nextQ}`;
  }
  return null;
}
