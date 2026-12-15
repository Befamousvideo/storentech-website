import { isCallbackDecline } from "@/lib/chat/callback";
import { isMapDefinitionQuestion } from "@/lib/chat/map-answer";
import {
  isBuildFreeQuestion,
  isCallOrConsultQuestion,
  isGetStartedQuestion,
  isMapFreeQuestion,
  isMechanicalDesignQuestion,
} from "@/lib/chat/offer-ladder";

type HistoryTurn = {
  role: "user" | "assistant";
  content: string;
};

export const DISCOVERY_REPLY =
  "If this is your shop, I want to understand your situation before recommending anything. Roughly how many people are on the team, what is the biggest bottleneck right now, and which tools do you use today?";

const BUSINESS_INTRO_RE =
  /\b(?:i own|i run|we run|we own|we operate|we manage|i['’]m a|i am a|we['’]re a|we are a|i have (?:a |an )?.{0,40}\b(?:office|practice|company|shop|firm|restaurant|brokerage)|(?:my|our) (?:(?:mfg|manufacturing) (?:company|shop|firm|practice|office|team|business)|(?:company|shop|firm|practice|office|team)))\b/i;

const DETAILS_RE =
  /\b(?:employees?|headcount|people|staff|team of|\d+\s+(?:people|employees|staff)|bottleneck|missed calls?|quoting|quotes|rfqs?|reminders?|we use|using|hubspot|quickbooks|jobber|excel|jobboss|tools?|scheduling|order updates?|dispatchers?|emergency|voicemail|after[- ]hours|follow[- ]?ups?|lead routing|reactivation|insurance|no-shows?|confidential|client data|busy season|tenant|maintenance|reservations?|catering|abandoned|bilingual|spanish|buy and sell|acquisitions?|deals?)\b/i;

/** Skip discovery when they already asked for help or named a leak. */
const ALREADY_ASKING_RE =
  /\?|\b(?:can (?:ai |you )?help|do you (?:write|do|offer|build|handle|work)|what would|how would|where would|custom solutions)\b/i;

export function isDiscoveryReply(text: string) {
  return (
    /how many people/i.test(text) &&
    /bottleneck/i.test(text) &&
    /tools/i.test(text)
  );
}

export function conversationHasDetails(messages: HistoryTurn[]) {
  return messages.some((row) => DETAILS_RE.test(row.content));
}

export function discoveryAlreadyAsked(messages: HistoryTurn[]) {
  return messages.some(
    (row) => row.role === "assistant" && isDiscoveryReply(row.content),
  );
}

export function isBusinessIntroWithoutDetails(question: string, messages: HistoryTurn[]) {
  if (isMechanicalDesignQuestion(question)) return false;
  if (isGetStartedQuestion(question) || isMapFreeQuestion(question)) return false;
  if (isBuildFreeQuestion(question) || isCallOrConsultQuestion(question)) return false;
  if (isMapDefinitionQuestion(question)) return false;
  if (isCallbackDecline(question)) return false;
  if (!BUSINESS_INTRO_RE.test(question)) return false;
  if (ALREADY_ASKING_RE.test(question)) return false;
  if (conversationHasDetails(messages)) return false;
  if (discoveryAlreadyAsked(messages)) return false;
  return true;
}

export function discoveryReplyFor(question: string, messages: HistoryTurn[]) {
  if (!isBusinessIntroWithoutDetails(question, messages)) return null;
  return DISCOVERY_REPLY;
}
