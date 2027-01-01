import { BOOKING_CTA_HREF } from "@/lib/site";

const BOOK_A_CALL_MARKDOWN = `[Book a call](${BOOKING_CTA_HREF})`;

export const REQUEST_CALLBACK_LABEL = "request a callback";
export const REQUEST_CALLBACK_MARKDOWN = `[${REQUEST_CALLBACK_LABEL}](#callback)`;

export const CALLBACK_INVITE =
  `Of course. You can ${REQUEST_CALLBACK_MARKDOWN} and someone from StorenTech will get back to you. If it's easier later, you can also ${BOOK_A_CALL_MARKDOWN}.`;

export const CALLBACK_CONFIRMATION =
  "Thanks, your callback request is in. Vincent will follow up with you.";

const DECLINE_RE =
  /\b(?:no thanks|no thank you|don['’]?t want to book|do not want to book|not interested in (?:a )?call|don['’]?t want (?:a )?call|do not want (?:a )?call|skip the call|not now|maybe later|i['’]?ll (?:just )?think about it|not ready to (?:book|talk)|just looking|rather not book)\b/i;

const CALLBACK_REQUEST_RE =
  /\b(?:call me back|callback|call[- ]back|have someone call(?: me)?(?: back)?|request a callback|someone call me)\b/i;

export function isCallbackDecline(text: string) {
  return DECLINE_RE.test(text);
}

export function isCallbackRequest(text: string) {
  return CALLBACK_REQUEST_RE.test(text) || isCallbackDecline(text);
}

export function isCallbackInvite(text: string) {
  return text.includes("request a callback") && text.includes("get back to you");
}

export function isCallbackConfirmation(text: string) {
  return (
    /callback request is in/i.test(text) ||
    /Vincent will follow up with you/i.test(text)
  );
}
