/** Exact TCPA consent copy shown on the callback form. Store by version, not client text. */
export const CALLBACK_CONSENT_TEXT_VERSION = "callback-consent-2026-12-v1" as const;

export const CALLBACK_CONSENT_LABEL =
  "Optional. I agree that StorenTech AI may call and text me at the phone number above about my request and about StorenTech AI's services, including with an automated dialing system, a prerecorded or artificial (AI-generated) voice, and automated text messages. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out or HELP for help. Consent is not a condition of any purchase.";

export function callbackConsentSnapshot() {
  return {
    version: CALLBACK_CONSENT_TEXT_VERSION,
    text: CALLBACK_CONSENT_LABEL,
  };
}
