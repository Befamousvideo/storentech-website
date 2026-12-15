import { CALLBACK_INVITE, isCallbackInvite } from "@/lib/chat/callback";

export const HUMAN_HANDOFF_REPLY = CALLBACK_INVITE;

const HANDOFF_RE =
  /\b(?:talk to (?:a )?(?:person|human)|speak (?:to|with) (?:a )?(?:human|person|someone)|(?:a )?real person|human please|let me talk to (?:a )?(?:human|person)|connect me with (?:a )?(?:human|person|someone)|i want (?:a )?(?:human|person)|this isn['’]?t helping|you(?:'re| are) not helping|this is useless|so frustrating)\b/i;

export function isHumanHandoffRequest(text: string) {
  return HANDOFF_RE.test(text);
}

export function isHumanHandoffReply(text: string) {
  return isCallbackInvite(text);
}
