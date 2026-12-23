import type { DemoProspect, DemoSlot4 } from "@/lib/demo/prospects";
import { DEMO_RECEPTIONIST_NAME } from "@/lib/demo/prospects";

export function demoHeadline(company: string) {
  return `Hear an AI receptionist answer for ${company}`;
}

export function demoExplanation(company: string) {
  return `Speak with ${DEMO_RECEPTIONIST_NAME}, a sample AI receptionist for ${company}. Ask to book a service call, check hours, or describe an after-hours emergency.`;
}

export function demoPageTitle(company: string) {
  return `${demoHeadline(company)} | StorenTech AI`;
}

export function demoPageDescription(prospect: DemoProspect) {
  return demoExplanation(prospect.company);
}

export function demoEndedTitle() {
  return "This demo has ended | StorenTech AI";
}

export function demoEndedHeading() {
  return "This demo has ended";
}

export function demoEndedBody() {
  return "This sample is no longer available. Book a call if you want to talk through an AI receptionist for your business.";
}

export const DEMO_START_LABEL = `Talk with ${DEMO_RECEPTIONIST_NAME}`;
export const DEMO_END_LABEL = "End the demo";
export const DEMO_UNAVAILABLE_LABEL = "demo unavailable";
export const DEMO_LIMIT_LABEL = "Today's demo limit for this visitor is used up.";
export const DEMO_TIMER_LABEL = "Time left";
export const DEMO_SERVICES_HEADING = "What we can add";
export const DEMO_SERVICE_OPPORTUNITY_MAP = "AI Opportunity Map";
export const DEMO_SERVICE_VOICE_AGENT = "Voice agent";
export const DEMO_SERVICE_CHATBOT = "Chatbot";
export const DEMO_SLOT4_PLACEHOLDER_LABEL = "To be confirmed";
export const DEMO_SLOT4_MISSED_CALL_LABEL =
  "Missed-call text-back and follow-up";
export const DEMO_CTA_HEADING = "Next step";
export const DEMO_CALLBACK_LABEL = "Ask Vincent to call";
export const DEMO_FORM_LABEL = "Send a note";
export const DEMO_INTERVIEW_LABEL = "Start the onboarding interview now";
export const DEMO_OFFER_HEADING = "Offer";
export const DEMO_OFFER_PLACEHOLDER = "[OFFER TERMS PENDING APPROVAL]";

export const DEMO_SERVICE_BODIES = {
  opportunityMap:
    "A paid report that shows where time and money leak, and what to fix first.",
  voiceAgent:
    "Answer every call, take the details, and pass them to the right person.",
  chatbot:
    "Answer visitors on your website around the clock and capture their details.",
  placeholder: "A fourth service will land here once it is confirmed.",
  missedCallTextback:
    "Text back missed callers and keep follow-up moving without retyping.",
} as const;

export const DEMO_SLOT4_TITLES: Record<Exclude<DemoSlot4, "hidden">, string> = {
  placeholder: DEMO_SLOT4_PLACEHOLDER_LABEL,
  "missed-call-textback": DEMO_SLOT4_MISSED_CALL_LABEL,
};

export const DEMO_CALLBACK_INTRO =
  "Leave your name and a time window. Vincent will call you back.";
export const DEMO_FORM_INTRO =
  "Tell us what is leaking. We will reply from the office.";
export const DEMO_CALLBACK_WHEN_LABEL = "When should Vincent call";
export const DEMO_FORM_NOTE_LABEL = "What is leaking";
export const DEMO_LEAD_SENDING = "Sending";
export const DEMO_LEAD_ERROR = "The form did not send. Try again.";
export const DEMO_LEAD_OK = "Received. We will reply from the office.";

export function formatDemoTimer(seconds: number) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(clamped / 60);
  const rest = clamped % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}
