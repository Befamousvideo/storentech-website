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
import { PRODUCT_SAFE_NAMES } from "@/lib/chat/integrations";
import { polishReplySentences } from "@/lib/chat/sentences";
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

/** Short first-turn welcomes. First four words stay unique so openers do not clone. */
export const WARM_WELCOMES = [
  "Thanks for reaching out.",
  "Glad you stopped by.",
  "Happy to help.",
  "Great question.",
  "Happy you found us.",
  "Thanks for dropping in.",
] as const;

export function pickWarmWelcome(seed = "") {
  if (!seed) return WARM_WELCOMES[0];
  let sum = 0;
  for (const ch of seed) sum += ch.charCodeAt(0);
  return WARM_WELCOMES[Math.abs(sum) % WARM_WELCOMES.length] ?? WARM_WELCOMES[0];
}

export function startsWithWarmWelcome(text: string) {
  const trimmed = text.trim();
  return WARM_WELCOMES.some((line) => trimmed.startsWith(line));
}

const FIRST_QUESTION: Record<Industry, string> = {
  manufacturing: "About how many people or plants do you run?",
  cre: "Are you a brokerage, an owner, or an investor?",
  law: "How many attorneys and staff?",
  dental: "How many locations and front-desk staff?",
  hvac: "How many techs and office staff?",
  retail: "How many stores, and do you sell online too?",
  accounting: "How many staff?",
  generic: "About how many people work there?",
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

function stockFitsQuestion(industry: Industry, question: string) {
  const q = question.toLowerCase();
  switch (industry) {
    case "hvac":
      return /\bno-heat|no-cool|after[- ]hours|voicemail|night\b/.test(q);
    case "dental":
      return /\bno-shows?|miss(?:ed)? calls?|unscheduled|phones?|front desk|reminders?\b/.test(q);
    case "manufacturing":
      return /\bquotes?|rfqs?|order[- ]status|intake\b/.test(q);
    case "cre":
      return /\blisting inquir|missed|follow-up emails?|weekend\b/.test(q);
    case "law":
      return /\bafter[- ]hours|missed calls?|intake|phones?\b/.test(q);
    case "retail":
      return /\bstock|hours|after we close|abandoned|after[- ]hours\b/.test(q);
    case "accounting":
      return /\bdocuments?|intake|reminders?|tax season\b/.test(q);
    default:
      return /\bmissed calls?|follow-up\b/.test(q);
  }
}

function suggestionFor(industry: Industry, question: string, blob: string) {
  const q = question.toLowerCase();
  if (/\bshopify\b/i.test(q) || (/\bshopify\b/i.test(blob) && /\bwe use\b/i.test(q))) {
    if (/\bstock\b|\bhours\b|after we close|after[- ]hours/i.test(q) || /\bstock\b|\bhours\b/i.test(blob)) {
      return "After-hours stock and hours questions on a Shopify store are a common first leak, plus abandoned-cart follow-up.";
    }
    return "On Shopify, after-hours product questions and abandoned-cart follow-up are a common first leak.";
  }
  if (/\bservicetitan\b/i.test(q)) {
    return "After-hours calls can be captured against the dispatch software you named.";
  }
  if (/\bscheduling system\b/i.test(q)) {
    return "Automated reminders through the scheduling system you already use are a common first win.";
  }
  if (!stockFitsQuestion(industry, question)) return "";
  return exampleFor(industry, question, blob);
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
  if (/\b(?:commercial real estate|\bcre\b|brokerage|brokers?|listings?|properties)\b/.test(q)) {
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
    /where does (?:the team lose time|work pile up|that follow-up stall)/i.test(lower) ||
    /which questions or follow-ups/i.test(lower) ||
    /how do those weekend inquiries come in/i.test(lower) ||
    /where do those estimates stall/i.test(lower) ||
    /do those reminders go by text/i.test(lower)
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

export function isManufacturingWorkWithQuestion(text: string) {
  return (
    /\b(?:do you |can you )?work with\b/i.test(text) && /\bmanufactur/i.test(text)
  );
}

export function manufacturingWorkWithReply(question: string, messages: HistoryTurn[]) {
  const nextQ = remainingDiscoveryQuestion(question, "manufacturing", messages);
  const body =
    "Yes. For manufacturing teams, StorenTech can take RFQ and quote intake, search specs, and answer order-status questions.";
  const text = nextQ
    ? `${body} ${nextQ}`
    : `${body} The AI Opportunity Map ranks which of those pays back first.`;
  return firstTurnWelcome(text, messages, question, "manufacturing");
}

export function isClientIntakeQuestion(text: string) {
  return /\b(?:client )?intake\b/i.test(text) && /\bchatbots?\b/i.test(text);
}

export function clientIntakeReply(question: string, messages: HistoryTurn[]) {
  const industry = industryOfConversation(question, messages);
  const nextQ = remainingDiscoveryQuestion(
    question,
    industry === "generic" ? "law" : industry,
    messages,
  );
  const body =
    "A staff-reviewed intake chatbot can capture the basics, then a person takes over. Advice, legal, and clinical questions stay with the team.";
  const text = nextQ
    ? `${body} ${nextQ}`
    : `${body} The AI Opportunity Map ranks the opportunities that pay back first.`;
  return firstTurnWelcome(text, messages, question, industry === "generic" ? "law" : industry);
}

export function isUnscheduledTreatmentQuestion(text: string) {
  return /\bunscheduled treatment\b/i.test(text);
}

export function unscheduledTreatmentReply(question: string, messages: HistoryTurn[]) {
  const nextQ = remainingDiscoveryQuestion(question, "dental", messages);
  const body =
    "Yes. A common first win for dental offices is a staff-reviewed reminder after unscheduled treatment so chairs do not sit empty. Clinical questions stay with the team.";
  const text = nextQ ? `${body} ${nextQ}` : body;
  return firstTurnWelcome(text, messages, question, "dental");
}

export function isAbandonedCartQuestion(text: string) {
  if (/\bbetween\b/i.test(text)) return false;
  return (
    /\babandoned[- ]carts?\b/i.test(text) &&
    /\b(?:can you help|help with)\b/i.test(text)
  );
}

export function abandonedCartReply(question: string, messages: HistoryTurn[]) {
  const industry = industryOfConversation(question, messages);
  const nextQ = remainingDiscoveryQuestion(
    question,
    industry === "generic" ? "retail" : industry,
    messages,
  );
  const body =
    "Yes. Abandoned-cart follow-up can send a staff-reviewed reminder after a shopper leaves items in the cart, so the store can recover the sale.";
  const text = nextQ ? `${body} ${nextQ}` : `${body} Which storefront or cart tool do you use?`;
  return firstTurnWelcome(text, messages, question, industry === "generic" ? "retail" : industry);
}

export function isRfqRetypeQuestion(text: string) {
  return (
    /\brfqs?\b/i.test(text) &&
    /\b(?:retyp(?:e|es|ing)|copy(?:ing)?|type them)\b/i.test(text)
  );
}

export function rfqRetypeReply(question: string, messages: HistoryTurn[]) {
  const body =
    "Retyping RFQs from email into an ERP is a leak. Quote intake can capture those emails so staff is not typing them again.";
  const bottleneckQ = NEXT_QUESTION.manufacturing[0] ?? "";
  if (bottleneckQ && !assistantAlreadyAsked(messages, bottleneckQ)) {
    return firstTurnWelcome(`${body} ${bottleneckQ}`, messages, question, "manufacturing");
  }
  const nextQ = remainingDiscoveryQuestion(question, "manufacturing", messages);
  if (nextQ) return firstTurnWelcome(`${body} ${nextQ}`, messages, question, "manufacturing");
  return firstTurnWelcome(
    `${body} The AI Opportunity Map ranks whether that pays back first.`,
    messages,
    question,
    "manufacturing",
  );
}

export function isCalendarJobsQuestion(text: string) {
  return (
    /\bcalendar\b/i.test(text) &&
    /\b(?:book|put)\b/i.test(text) &&
    /\b(?:jobs?|appointments?)\b/i.test(text)
  );
}

export const CALENDAR_JOBS_ANSWER =
  "A voice agent can answer after-hours calls, capture the job details and urgency, and line the work up for your team first thing in the morning.";

export function calendarJobsReply(question: string, messages: HistoryTurn[]) {
  const industry = industryOfConversation(question, messages);
  const nextQ = remainingDiscoveryQuestion(question, industry, messages);
  const text = nextQ
    ? `${CALENDAR_JOBS_ANSWER} ${nextQ}`
    : `${CALENDAR_JOBS_ANSWER} The AI Opportunity Map ranks which of those pays back first.`;
  return firstTurnWelcome(text, messages, question, industry);
}

function userBlob(question: string, messages: HistoryTurn[]) {
  return `${question} ${messages
    .filter((row) => row.role === "user")
    .map((row) => row.content)
    .join(" ")}`.toLowerCase();
}

function firstTurnWelcome(
  text: string,
  messages: HistoryTurn[],
  question = "",
  _industry: Industry = "generic",
) {
  void _industry;
  if (messages.some((row) => row.role === "assistant")) return text;
  if (startsWithWarmWelcome(text)) return text;
  return `${pickWarmWelcome(question)} ${text}`;
}

function assistantAlreadyAsked(messages: HistoryTurn[], prompt: string) {
  const needle = prompt.slice(0, 48).toLowerCase();
  return messages.some(
    (row) => row.role === "assistant" && row.content.toLowerCase().includes(needle),
  );
}

const SIZE_NUMBER_RE =
  "(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|several)";

function sizeQuestionFor(industry: Industry, question: string, blob: string) {
  if (industry === "cre" && creRoleForReply(question, blob)) {
    return "About how many agents, owners, or staff?";
  }
  return FIRST_QUESTION[industry];
}

function hasCompleteSize(blob: string, industry: Industry) {
  const b = blob.toLowerCase();
  const n = SIZE_NUMBER_RE;
  switch (industry) {
    case "dental":
      return (
        new RegExp(`${n}\\s+locations?`).test(b) &&
        new RegExp(`${n}\\s+(?:front-desk\\s+)?staff`).test(b)
      );
    case "hvac":
      return (
        new RegExp(`${n}\\s+techs?`).test(b) &&
        new RegExp(`${n}\\s+(?:office\\s+)?staff`).test(b)
      );
    case "cre":
      return new RegExp(`${n}\\s+(?:agents?|owners?|staff|people)`).test(b);
    case "manufacturing":
      return (
        new RegExp(`${n}\\s+(?:people|employees?|plants?|staff)`).test(b) ||
        /headcount|team of/.test(b)
      );
    case "law":
      return new RegExp(`${n}\\s+(?:attorneys?|staff)`).test(b);
    case "retail":
      return new RegExp(`${n}\\s+stores?`).test(b) || /one store/.test(b);
    case "accounting":
      return new RegExp(`${n}\\s+staff`).test(b);
    default:
      return new RegExp(`${n}\\s+(?:people|employees?|staff)`).test(b);
  }
}

function remainingDiscoveryQuestion(
  question: string,
  industry: Industry,
  messages: HistoryTurn[],
) {
  const blob = userBlob(question, messages);
  const [bottleneckQ, toolsQ] = NEXT_QUESTION[industry];
  const sizeQ = sizeQuestionFor(industry, question, blob);
  const hasTools = hasToolsDetail(blob);
  const askedSize =
    assistantAlreadyAsked(messages, sizeQ) ||
    assistantAlreadyAsked(messages, FIRST_QUESTION[industry]);
  const askedBottleneck = assistantAlreadyAsked(messages, bottleneckQ);
  const askedTools = assistantAlreadyAsked(messages, toolsQ);
  const movedPastSize = askedBottleneck || askedTools || hasBottleneckDetail(blob);
  if (!hasCompleteSize(blob, industry) && !askedSize && !movedPastSize) return sizeQ;
  if (!hasBottleneckDetail(blob) && !askedBottleneck) return bottleneckQ;
  if (askedBottleneck && !hasTools && !askedTools) return toolsQ;
  const deeper = deeperFollowUp(question, industry);
  if (deeper && !assistantAlreadyAsked(messages, deeper) && !hasTools && !askedTools) {
    return deeper;
  }
  if (!hasTools && !askedTools) return toolsQ;
  return null;
}

/** One level deeper than the leak the visitor already named. Never restate it. */
function deeperFollowUp(question: string, industry: Industry) {
  const q = question.toLowerCase();
  if (/\blisting inquir/.test(q) || (/\bweekend\b/.test(q) && /\binquir/.test(q))) {
    return "How do those weekend inquiries come in: calls, texts, or portal leads?";
  }
  if (/\bspend hours\b/.test(q) && /\bfollow-up emails?\b/.test(q)) {
    return "Where does that follow-up stall: after a showing, after a listing call, or later in the deal?";
  }
  if (industry === "cre" && /\bfollow-up emails?\b/.test(q)) {
    return "Where does that follow-up stall: after a showing, after a listing call, or later in the deal?";
  }
  if (/\bestimates?\b/.test(q) && /\bfollow/.test(q)) {
    return "Where do those estimates stall: writing them, sending them, or the follow-up after?";
  }
  if (/\bunscheduled treatment\b/.test(q)) {
    return "Do those reminders go by text, email, or phone today?";
  }
  return null;
}

function hasBottleneckDetail(blob: string) {
  return /\b(?:quotes?|rfqs?|estimates?|missed calls?|no-shows?|don['’]?t show|stock|follow-up|follows?\s+up|listing inquir(?:y|ies)?|unscheduled treatment|no-heat|voicemail|paperwork|phones?|documents?|after[- ]hours|after we close|abandoned|(?:client )?intake)\b/.test(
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
  if (/\bspend hours\b/.test(q) && /\bfollow-up emails?\b/.test(q)) {
    return "Spending hours on follow-up emails is a leak.";
  }
  if (/\bfollow-up emails?\b/.test(q) || (/\bemails?\b/.test(q) && /\bfollow/.test(q))) {
    return "Follow-up emails like that are a leak.";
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
  const namedTools = namedToolsPhrase(question);
  if (namedTools) return namedTools;
  if (/\bservicetitan\b/.test(q)) {
    return "ServiceTitan is useful context.";
  }
  if (/\bscheduling system\b/.test(q)) {
    return "The scheduling system you named is useful context.";
  }
  if (/\bwe use\b/.test(q) || /\busing\b/.test(q)) {
    return "Those tools are useful context.";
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
  let example = suggestionFor(industry, question, blob);
  if (
    industry === "retail" &&
    /\bonline\b/i.test(blob) &&
    /\b(?:store|in person|in-store|in store)\b/i.test(blob)
  ) {
    example =
      "For a store that sells online and in person, after-hours stock and hours questions and abandoned-cart follow-up are the usual first leaks.";
  }
  if (!example.trim()) example = exampleFor(industry, question, blob);
  const sizeQ =
    industry === "cre"
      ? "About how many agents, owners, or staff?"
      : FIRST_QUESTION[industry];
  const hasSize =
    /\b(?:\d+\s+(?:people|employees?|staff|agents?|locations?|plants?|techs?|attorneys?)|headcount|team of|how many|one store|several)\b/i.test(
      blob,
    );
  if (
    !hasSize &&
    !assistantAlreadyAsked(messages, sizeQ) &&
    !assistantAlreadyAsked(messages, FIRST_QUESTION[industry])
  ) {
    return firstTurnWelcome(`${example} ${sizeQ}`, messages, question, industry);
  }
  const nextQ = remainingDiscoveryQuestion(question, industry, messages);
  if (!nextQ || assistantAlreadyAsked(messages, nextQ)) {
    return firstTurnWelcome(
      `${example} The AI Opportunity Map ranks which of those pays back first.`,
      messages,
      question,
      industry,
    );
  }
  return firstTurnWelcome(`${example} ${nextQ}`, messages, question, industry);
}

function withMapRank(body: string, rank: string) {
  if (/The AI Opportunity Map ranks/i.test(body)) return body;
  return `${body} ${rank}`;
}

function namedToolsPhrase(question: string) {
  const found: string[] = [];
  for (const name of PRODUCT_SAFE_NAMES) {
    const re = new RegExp(`\\b${name.replace(/\s+/g, "\\s+")}\\b`, "i");
    if (re.test(question) && !found.some((row) => row.toLowerCase() === name.toLowerCase())) {
      found.push(name);
    }
  }
  if (found.length === 0) return "";
  if (found.length === 1) return `${found[0]} is useful context.`;
  if (found.length === 2) return `${found[0]} and ${found[1]} are useful context.`;
  return `${found.slice(0, -1).join(", ")}, and ${found[found.length - 1]} are useful context.`;
}

function closeDiscoveryReply(question: string, messages: HistoryTurn[], industry: Industry) {
  const reflect = reflectWhatWasSaid(question, industry);
  const blob = userBlob(question, messages);
  const stock = suggestionFor(industry, question, blob) || exampleFor(industry, question, blob);
  return withMapRank(`${reflect} ${stock}`, "The AI Opportunity Map ranks what to build first.");
}

export function discoveryReplyFor(question: string, messages: HistoryTurn[]) {
  const text = draftDiscoveryReply(question, messages);
  return text ? polishReplySentences(text) : null;
}

function draftDiscoveryReply(question: string, messages: HistoryTurn[]) {
  const industry = industryOfConversation(question, messages);
  const round = discoveryRoundCount(messages);
  if (discoveryAlreadyAsked(messages)) {
    const isStatement =
      (BUSINESS_INTRO_RE.test(question) ||
        /^i run a/i.test(question) ||
        DETAILS_RE.test(question) ||
        industry !== "generic") &&
      !PRODUCT_QUESTION_RE.test(question) &&
      !isGetStartedQuestion(question);
    return isStatement ? closeDiscoveryReply(question, messages, industry) : null;
  }
  if (isManufacturingWorkWithQuestion(question)) {
    return manufacturingWorkWithReply(question, messages);
  }
  if (isRfqRetypeQuestion(question)) {
    return rfqRetypeReply(question, messages);
  }
  if (isClientIntakeQuestion(question)) {
    return clientIntakeReply(question, messages);
  }
  if (isUnscheduledTreatmentQuestion(question)) {
    return unscheduledTreatmentReply(question, messages);
  }
  if (isAbandonedCartQuestion(question)) {
    return abandonedCartReply(question, messages);
  }
  if (isCalendarJobsQuestion(question)) {
    return calendarJobsReply(question, messages);
  }
  if (isWhatWouldAiDoQuestion(question) && !isAccountingAutomateQuestion(question)) {
    return whatWouldAiDoReply(question, messages);
  }
  if (isProductOrLadder(question)) return null;
  if (isBusinessIntroWithoutDetails(question, messages)) {
    if (round === 0) {
      if (industry === "cre" && creRoleOf(question)) {
        return firstTurnWelcome(
          "About how many agents, owners, or staff?",
          messages,
          question,
          industry,
        );
      }
      return firstTurnWelcome(FIRST_QUESTION[industry], messages, question, industry);
    }
    const nextIntro = remainingDiscoveryQuestion(question, industry, messages);
    return nextIntro
      ? firstTurnWelcome(nextIntro, messages, question, industry)
      : nextIntro;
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
    if (!nextQ || assistantAlreadyAsked(messages, nextQ)) {
      const stock = suggestionFor(industry, question, blob);
      const body = stock ? `${reflect} ${stock}` : reflect;
      return firstTurnWelcome(
        withMapRank(body, "The AI Opportunity Map ranks what to build first."),
        messages,
        question,
        industry,
      );
    }
    return firstTurnWelcome(`${reflect} ${nextQ}`, messages, question, industry);
  }
  return null;
}
