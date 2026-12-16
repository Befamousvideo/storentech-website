import { BOOKING_CTA_HREF } from "@/lib/site";
import { isCallbackInvite, REQUEST_CALLBACK_MARKDOWN } from "@/lib/chat/callback";

const BOOK_A_CALL_MARKDOWN = `[Book a call](${BOOKING_CTA_HREF})`;

export const HUMAN_HANDOFF_REPLY =
  `You can ${REQUEST_CALLBACK_MARKDOWN} and someone from StorenTech will get back to you. If it's easier later, you can also ${BOOK_A_CALL_MARKDOWN}.`;

export const FRUSTRATION_REPLY = `Sorry about that. ${HUMAN_HANDOFF_REPLY}`;

const PERSON_RE =
  /\b(?:talk to (?:a )?(?:person|human)|speak (?:to|with) (?:a )?(?:human|person|someone)|(?:a )?real person|human please|let me talk to (?:a )?(?:human|person)|connect me with (?:a )?(?:human|person|someone)|i want (?:a )?(?:human|person)|i want to talk to a real person)\b/i;

const FRUSTRATION_RE =
  /\b(?:this isn['’]?t helping|you(?:'re| are) not helping|this is useless|so frustrating)\b/i;

export function isFrustrationRequest(text: string) {
  return FRUSTRATION_RE.test(text) && !PERSON_RE.test(text);
}

export function isHumanHandoffRequest(text: string) {
  return PERSON_RE.test(text) || FRUSTRATION_RE.test(text);
}

export function isHumanHandoffReply(text: string) {
  return isCallbackInvite(text);
}
