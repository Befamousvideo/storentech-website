import type { DemoProspect } from "@/lib/demo/prospects";

export function demoHeadline(company: string) {
  return `Hear an AI receptionist answer for ${company}`;
}

export function demoExplanation(company: string) {
  return `Speak with a sample AI receptionist for ${company}. Ask to book a service call, check hours, or describe an after-hours emergency.`;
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

export const DEMO_START_LABEL = "Talk to the demo";
export const DEMO_END_LABEL = "End the demo";
export const DEMO_UNAVAILABLE_LABEL = "demo unavailable";
export const DEMO_LIMIT_LABEL = "Today's demo limit for this visitor is used up.";
export const DEMO_TIMER_LABEL = "Time left";

export function formatDemoTimer(seconds: number) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(clamped / 60);
  const rest = clamped % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}
