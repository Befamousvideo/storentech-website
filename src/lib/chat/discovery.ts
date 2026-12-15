import { isCallbackRequest } from "@/lib/chat/callback";
import { isMapDefinitionQuestion } from "@/lib/chat/map-answer";
import {
  isBuildFreeQuestion,
  isCallOrConsultQuestion,
  isGetStartedQuestion,
  isMapFreeQuestion,
  isMechanicalDesignQuestion,
} from "@/lib/chat/offer-ladder";
import { splitVisitorQuestions } from "@/lib/chat/questions";

type HistoryTurn = {
  role: "user" | "assistant";
  content: string;
};

type Industry =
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

/** First-turn fallback used in copy-rule scans. */
export const DISCOVERY_REPLY = FIRST_QUESTION.generic;

const BUSINESS_INTRO_RE =
  /\b(?:i own|i run|we run|we own|we operate|we manage|i['’]m a|i am a|we['’]re a|we are a|i have (?:a |an )?.{0,40}\b(?:office|practice|company|shop|firm|restaurant|brokerage)|(?:my|our) (?:(?:mfg|manufacturing) (?:company|shop|firm|practice|office|team|business)|(?:company|shop|firm|practice|office|team)))\b/i;

const DETAILS_RE =
  /\b(?:employees?|headcount|people|staff|team of|\d+\s+(?:people|employees|staff|locations?|plants?|techs?)|bottleneck|missed calls?|quoting|quotes|rfqs?|reminders?|we use|using|hubspot|quickbooks|jobber|excel|jobboss|tools?|scheduling|order updates?|dispatchers?|emergency|voicemail|after[- ]hours|follow[- ]?ups?|lead routing|reactivation|insurance|no-shows?|confidential|client data|busy season|tenant|maintenance|reservations?|catering|abandoned|bilingual|spanish|buy and sell|acquisitions?|deals?)\b/i;

/** Skip discovery when they already asked for a product or help, not a bare intro. */
const ALREADY_ASKING_RE =
  /\?|\b(?:can (?:ai |you )?help|do you (?:write|do|offer|build|handle|work)|what would|how would|where would|custom solutions)\b/i;

export function industryOf(text: string): Industry {
  const q = text.toLowerCase();
  if (/\b(?:mfg|manufactur|machine shop|plants?)\b/.test(q)) return "manufacturing";
  if (/\b(?:commercial real estate|\bcre\b|brokerage|listings?|properties)\b/.test(q)) {
    return "cre";
  }
  if (/\b(?:law firm|attorney|attorneys|legal)\b/.test(q)) return "law";
  if (/\b(?:dental|dentist|dentists)\b/.test(q)) return "dental";
  if (/\b(?:hvac|no-heat|no-cool)\b/.test(q)) return "hvac";
  if (/\b(?:retail|store|stores)\b/.test(q)) return "retail";
  if (/\b(?:accounting|accountant|cpa|tax season)\b/.test(q)) return "accounting";
  return "generic";
}

export function isDiscoveryReply(text: string) {
  const lower = text.toLowerCase();
  if (!/\?\s*$/.test(text.trim())) return false;
  return (
    /how many (?:people|plants|attorneys|techs|stores|locations|staff)/i.test(lower) ||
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

export function isBusinessIntroWithoutDetails(question: string, messages: HistoryTurn[]) {
  if (isMechanicalDesignQuestion(question)) return false;
  if (isGetStartedQuestion(question) && splitVisitorQuestions(question).length < 2) {
    return false;
  }
  if (isMapFreeQuestion(question) || isBuildFreeQuestion(question)) return false;
  if (isCallOrConsultQuestion(question)) return false;
  if (isMapDefinitionQuestion(question)) return false;
  if (isCallbackRequest(question)) return false;
  if (!BUSINESS_INTRO_RE.test(question) && !/^i run a/i.test(question)) return false;
  if (ALREADY_ASKING_RE.test(question)) return false;
  if (DETAILS_RE.test(question)) return false;
  if (conversationHasDetails(messages)) return false;
  if (discoveryAlreadyAsked(messages)) return false;
  return true;
}

export function discoveryReplyFor(question: string, messages: HistoryTurn[]) {
  const industry = industryOf(question);
  const round = discoveryRoundCount(messages);
  if (isBusinessIntroWithoutDetails(question, messages)) {
    if (round === 0) return FIRST_QUESTION[industry];
    return NEXT_QUESTION[industry][round - 1] ?? null;
  }
  if (
    (BUSINESS_INTRO_RE.test(question) || /^i run a/i.test(question)) &&
    DETAILS_RE.test(question) &&
    !ALREADY_ASKING_RE.test(question) &&
    !isGetStartedQuestion(question) &&
    round < 3
  ) {
    return NEXT_QUESTION[industry][0] ?? FIRST_QUESTION[industry];
  }
  return null;
}
