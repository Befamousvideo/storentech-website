export const CALLBACK_INVITE =
  "No problem. If a call is not the right next step, leave your name, phone, email, company, and a good time to reach you, and Vincent will call you back.";

export const CALLBACK_CONFIRMATION =
  "Thanks, Vincent will reach out at the time you picked.";

const DECLINE_RE =
  /\b(?:no thanks|no thank you|don['’]?t want to book|do not want to book|not interested in (?:a )?call|don['’]?t want (?:a )?call|do not want (?:a )?call|skip the call|not now|maybe later|i['’]?ll (?:just )?think about it|not ready to (?:book|talk)|just looking)\b/i;

export function isCallbackDecline(text: string) {
  return DECLINE_RE.test(text);
}

export function isCallbackInvite(text: string) {
  return text.includes("Vincent will call you back");
}

export function isCallbackConfirmation(text: string) {
  return text.includes("Vincent will reach out at the time you picked");
}
