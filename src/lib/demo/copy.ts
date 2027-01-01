import type { DemoProspect, DemoSlot4 } from "@/lib/demo/prospects";
import { DEMO_RECEPTIONIST_NAME } from "@/lib/demo/prospects";

export function fillDemoCopy(template: string, prospect: DemoProspect) {
  return template
    .replaceAll("{{business_name}}", prospect.company)
    .replaceAll("{{city}}", prospect.city)
    .replaceAll("{{trade}}", prospect.trade)
    .replaceAll("{{slug}}", prospect.slug)
    .replaceAll("{{demo_prompt_example}}", prospect.demoPromptExample);
}

export const DEMO_SEO_TITLE =
  "Built for your {{city}} {{trade}} team | StorenTech";
export const DEMO_SEO_DESCRIPTION =
  "Try a live browser voice demo for your {{city}} {{trade}} business. Hear how your calls get answered, job details get captured, and appointments land on your calendar.";

export const DEMO_HERO_EYEBROW = "Built for your {{city}} {{trade}} team";
export const DEMO_HERO_HEADLINE =
  "{{business_name}}, get every {{trade}} call answered while your crew is on the job.";
export const DEMO_HERO_SUBHEAD =
  "You scanned the postcard that landed at your {{city}} office. Try the live voice demo below right in your browser to hear how your calls get answered, job details get captured, and appointments land on your calendar.";

export const DEMO_BANNER =
  "Demo only. This interactive sample was built for this page. Your business has not used or endorsed it.";
export const DEMO_VOICE_HEADING = "Talk to Sarah right in your browser";
export const DEMO_SARAH_LINE =
  "Sarah is our friendly AI operator. You could have one too.";
export const DEMO_VOICE_INTRO =
  "Click below to hear how your {{city}} {{trade}} callers get an immediate answer right from the browser, with no dial-in needed.";
export const DEMO_VOICE_PROMPT =
  'Not sure what to say? Try asking: "{{demo_prompt_example}}"';
export const DEMO_VOICE_CAPTION =
  "Hear how your callers get their service question answered, share what is going on and where the property is located, and leave your team with everything needed to confirm the appointment.";

export const DEMO_SERVICES_HEADING =
  "What you get for your {{trade}} business";
export const DEMO_SERVICES_INTRO =
  "Every setup fits how your office already runs, so your team stays in control of every important decision.";
export const DEMO_SERVICE_OPPORTUNITY_MAP = "AI Opportunity Map";
export const DEMO_SERVICE_VOICE_AGENT = "AI Voice Agent";
export const DEMO_SERVICE_CHATBOT = "Website Chatbot";
export const DEMO_SLOT4_PLACEHOLDER_LABEL = "To be confirmed";
export const DEMO_SLOT4_MISSED_CALL_LABEL = "Missed-Call Text-Back";

export const DEMO_SERVICE_BODIES = {
  opportunityMap:
    "Before you spend on a build, you get a comprehensive deep-dive report on how calls, follow-ups, and daily admin move through your business. You get an AI Opportunity Map showing where time and revenue leak, which fixes pay back first, and a Build Plan that is yours to keep. AI Opportunity Maps start at $1,000.",
  voiceAgent:
    "Your phone gets answered on the first ring when your crew is on a job site, your front desk is tied up, or the shop is closed for the night. Callers get clear answers to common service questions, their name, location, and issue get captured, and jobs land on your calendar using your rules. Urgent calls get flagged and routed straight to the person you choose.",
  chatbot:
    "Your website visitors get fast answers around the clock without adding work to your office staff. Every visitor gets help with everyday service and scheduling questions, your team gets the details needed to quote or dispatch, and homeowners and commercial customers move straight toward booking. Your web leads get an immediate reply instead of calling the next company.",
  placeholder: "A fourth service will land here once it is confirmed.",
  missedCallTextback:
    "When a call slips past your desk during a busy stretch, your caller gets a text right away. They know your team saw their call, share what they need help with, and stay warm instead of moving on to a competitor. Your office gets a clean summary ready for follow-up.",
} as const;

export const DEMO_SLOT4_TITLES: Record<Exclude<DemoSlot4, "hidden">, string> = {
  placeholder: DEMO_SLOT4_PLACEHOLDER_LABEL,
  "missed-call-textback": DEMO_SLOT4_MISSED_CALL_LABEL,
};

export const DEMO_CTA_HEADING =
  "Want to see what this looks like for your business?";
export const DEMO_CTA_SUPPORT =
  "Grab a quick slot on the calendar to walk through how your calls and leads come in today and see which automations pay back first for you.";
export const DEMO_MESSAGE_VINCENT =
  "Prefer to send a quick note instead? Message Vincent.";
export const DEMO_SIGNOFF = "Vincent";

export const DEMO_HOW_HEADING = "How it works";
export const DEMO_HOW_TRUST =
  "Based right here in Orange County, you work directly with Vincent from start to finish, and your people stay in the loop on everything built for your shop.";
export const DEMO_HOW_STEPS = [
  {
    title: "Interview",
    body: "Book a call to walk through how calls, estimates, and scheduling run in your business today and spot where work slips through the cracks.",
  },
  {
    title: "The Map",
    body: "You get your AI Opportunity Map, a deep-dive report that pinpoints where time and money leak and ranks which automations pay back first.",
  },
  {
    title: "The Build",
    body: "You keep the Build Plan and choose what goes live. The automations that pay back first get built around your rules, with your team in control.",
  },
] as const;

export const DEMO_FOOTER =
  "© 2026 StorenTech AI. All rights reserved. Orange County, California. This demo page was made for your business and does not imply endorsement.";
export const DEMO_FOOTER_PRIVACY_LABEL = "Privacy Policy";

export function demoPageTitle(prospect: DemoProspect) {
  return fillDemoCopy(DEMO_SEO_TITLE, prospect);
}

export function demoPageDescription(prospect: DemoProspect) {
  return fillDemoCopy(DEMO_SEO_DESCRIPTION, prospect);
}

export function demoHeadline(prospect: DemoProspect) {
  return fillDemoCopy(DEMO_HERO_HEADLINE, prospect);
}

export function demoHeroEyebrow(prospect: DemoProspect) {
  return fillDemoCopy(DEMO_HERO_EYEBROW, prospect);
}

export function demoHeroSubhead(prospect: DemoProspect) {
  if (prospect.heroSubhead) return fillDemoCopy(prospect.heroSubhead, prospect);
  return fillDemoCopy(DEMO_HERO_SUBHEAD, prospect);
}

export function demoVoiceIntro(prospect: DemoProspect) {
  return fillDemoCopy(DEMO_VOICE_INTRO, prospect);
}

export function demoVoicePrompt(prospect: DemoProspect) {
  return fillDemoCopy(DEMO_VOICE_PROMPT, prospect);
}

export function demoServicesHeading(prospect: DemoProspect) {
  return fillDemoCopy(DEMO_SERVICES_HEADING, prospect);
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

export const DEMO_START_LABEL = `Talk to ${DEMO_RECEPTIONIST_NAME}`;
export const DEMO_END_LABEL = "End the demo";
export const DEMO_UNAVAILABLE_LABEL = "demo unavailable";
export const DEMO_LIMIT_LABEL = "Today's demo limit for this visitor is used up.";
export const DEMO_TIMER_LABEL = "Time left";
export const DEMO_CALLBACK_LABEL = "Ask Vincent to call";
export const DEMO_FORM_LABEL = "Send a note";
export const DEMO_INTERVIEW_LABEL = "Start the onboarding interview now";
export const DEMO_OFFER_HEADING = "Offer";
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
