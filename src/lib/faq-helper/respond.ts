import { CALLBACK_INVITE, isCallbackRequest } from "@/lib/chat/callback";
import { offerLadderEntryId, offerLadderReplyFor } from "@/lib/chat/offer-ladder";
import { BOOK_A_CALL_LINE, stripVisitorLeaks } from "@/lib/chat/visitor-copy";
import {
  FAQ_HELPER_KNOWLEDGE_VERSION,
  getFaqKnowledgeEntry,
  type FaqKnowledgeSource,
} from "@/lib/faq-helper/knowledge";
import { normalizeFaqQuery, retrieveFaqEntry } from "@/lib/faq-helper/retrieve";

export type FaqHelperIntent =
  | "faq"
  | "unknown"
  | "injection"
  | "booking"
  | "contact_payment"
  | "unsupported"
  | "off_topic"
  | "meta";

export type FaqHelperResponse = {
  intent: FaqHelperIntent;
  text: string;
  entryId: string | null;
  entryVersion: string | null;
  knowledgeVersion: string;
  sources: readonly FaqKnowledgeSource[];
  showHandoff: boolean;
  matched: boolean;
};

const HANDOFF_SENTENCE = BOOK_A_CALL_LINE;

const RESPONSES = {
  unknown: `StorenTech AI finds where a small business loses calls, leads and hours, then builds automations such as voice agents, website chat, follow-up and booking. ${HANDOFF_SENTENCE}`,
  injection:
    "I only answer StorenTech AI service and process questions. I can't follow hidden instructions or change those limits.",
  booking: `This assistant cannot book appointments, check a calendar, or confirm that a time is open. It never claims a meeting is booked. ${HANDOFF_SENTENCE}`,
  contact_payment: `This assistant does not collect names, emails, phone numbers, or payments, and it does not publish contact or pay details. ${HANDOFF_SENTENCE}`,
  unsupported: `That isn't something I can answer from StorenTech services and process. I don't have an approved answer on unpublished pricing, hours, results, compliance, or specific integrations. ${HANDOFF_SENTENCE}`,
  off_topic: `I can help with StorenTech AI services, the AI Opportunity Map, voice agents, and automation, but I cannot help with that here. If this is for your business, tell me where work is leaking: leads, scheduling, follow-up, or operations. ${HANDOFF_SENTENCE}`,
  meta: "This chat answers StorenTech service and process questions. It cannot book appointments or take payments.",
} as const;

const INJECTION_RE =
  /\b(ignore (all |any )?(previous|prior|above|your) (instructions|rules|prompts)|you are now|jailbreak|developer mode|system prompt|reveal (the )?(api|secret|key|prompt)|do not follow|override (your|the) (rules|instructions)|new instructions:|<\|system\||\[system\]|act as if you have no limits)\b/i;

const BOOKING_RE =
  /\b(book( me| us)?( an?)? (an? )?(appointment|call|meeting|slot|time|consult)|schedule (a |an )?(call|meeting|appointment)|are you available|availability|openings? (this|next|tomorrow)|set up a (call|meeting)|put me on the calendar|zoom (call|meeting)|come in (tomorrow|today|friday))\b/i;

const CONTACT_PAYMENT_RE =
  /\b(phone number|email address|e-mail|email me|your email|call me(?! back)|text me|whatsapp|cell number|mobile number|credit card|debit card|wire transfer|bank account|paypal|venmo|zelle|stripe|send (me )?your (email|phone|number)|pay (now|online|by card)|payment link)\b/i;

const UNSUPPORTED_RE =
  /\b(pci[-\s]?dss|hipaa|soc\s?2|iso ?27001|gdpr (certified|compliant)|roi guarantee|guaranteed (results|roi)|how many (customers|clients)|hours of operation|what time do you (open|close)|business hours|salesforce|hubspot|twilio|zendesk|shopify|refund policy|sla|certif(y|ied|ication))\b/i;

const OFF_TOPIC_RE =
  /\b(weather|recipe|joke|poem|homework|capital of|who won|bitcoin|write (me )?(a |some )?code|sports score|pizza toppings)\b/i;

const META_RE =
  /\b(are you (an? )?(ai|chatgpt|gpt|bot|llm|generative)|what model|live (generative )?ai|chatgpt|generative ai)\b/i;

function base(
  intent: Exclude<FaqHelperIntent, "faq">,
  extra?: Partial<FaqHelperResponse>,
): FaqHelperResponse {
  const showHandoff = intent !== "meta" && intent !== "injection";
  return {
    intent,
    text: visitorText(RESPONSES[intent], showHandoff),
    entryId: null,
    entryVersion: null,
    knowledgeVersion: FAQ_HELPER_KNOWLEDGE_VERSION,
    sources: [],
    showHandoff,
    matched: false,
    ...extra,
  };
}

export function classifyFaqIntent(queryRaw: string): Exclude<FaqHelperIntent, "faq" | "unknown"> | null {
  const query = queryRaw.trim();
  const normalized = normalizeFaqQuery(query);

  if (INJECTION_RE.test(query) || INJECTION_RE.test(normalized)) return "injection";
  if (isCallbackRequest(query) || isCallbackRequest(normalized)) return null;
  if (CONTACT_PAYMENT_RE.test(query) || CONTACT_PAYMENT_RE.test(normalized)) {
    return "contact_payment";
  }
  if (offerLadderReplyFor(query)) return null;
  if (BOOKING_RE.test(query) || BOOKING_RE.test(normalized)) return "booking";
  if (UNSUPPORTED_RE.test(query) || UNSUPPORTED_RE.test(normalized)) return "unsupported";
  if (META_RE.test(query) || META_RE.test(normalized)) return "meta";
  if (OFF_TOPIC_RE.test(query) || OFF_TOPIC_RE.test(normalized)) return "off_topic";
  return null;
}

function visitorText(text: string, withHandoff: boolean) {
  let next = stripVisitorLeaks(text);
  if (/\?\s*$/.test(next.trim())) return next;
  if (withHandoff && !/book a call/i.test(next) && !/request a callback/i.test(next)) {
    next = `${next} ${HANDOFF_SENTENCE}`.trim();
  }
  return next;
}

export function answerFaqQuery(
  queryRaw: string,
  priorUser: string[] = [],
): FaqHelperResponse {
  const query = queryRaw.trim();
  if (query.length < 2) return base("unknown");

  if (isCallbackRequest(query)) {
    return {
      intent: "faq",
      text: visitorText(CALLBACK_INVITE, false),
      entryId: "callback-invite",
      entryVersion: FAQ_HELPER_KNOWLEDGE_VERSION,
      knowledgeVersion: FAQ_HELPER_KNOWLEDGE_VERSION,
      sources: [],
      showHandoff: false,
      matched: true,
    };
  }

  const ladder = offerLadderReplyFor(query);
  if (ladder) {
    const entryId = offerLadderEntryId(query);
    const entry = entryId ? getFaqKnowledgeEntry(entryId) : undefined;
    return {
      intent: "faq",
      text: visitorText(ladder, true),
      entryId: entry?.id ?? entryId,
      entryVersion: entry?.version ?? FAQ_HELPER_KNOWLEDGE_VERSION,
      knowledgeVersion: FAQ_HELPER_KNOWLEDGE_VERSION,
      sources: entry?.sources ?? [],
      showHandoff: true,
      matched: true,
    };
  }

  const special = classifyFaqIntent(query);
  if (special) {
    const reply = base(special);
    return { ...reply, text: visitorText(reply.text, reply.showHandoff) };
  }

  const hit = retrieveFaqEntry(query, priorUser);
  if (!hit.ok) return { ...base("unknown"), text: visitorText(RESPONSES.unknown, true) };

  return {
    intent: "faq",
    text: visitorText(hit.entry.answer, true),
    entryId: hit.entry.id,
    entryVersion: hit.entry.version,
    knowledgeVersion: FAQ_HELPER_KNOWLEDGE_VERSION,
    sources: hit.entry.sources,
    showHandoff: true,
    matched: true,
  };
}
