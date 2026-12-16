import { LEGAL_ENTITY_ADDRESS, LEGAL_ENTITY_NAME } from "@/lib/privacy-placeholders";

/**
 * Exact TCPA consent copy shown on the callback form. Store by version, not client text.
 * Bump CALLBACK_CONSENT_TEXT_VERSION whenever this string changes, including when
 * LEGAL_ENTITY_NAME or LEGAL_ENTITY_ADDRESS placeholders are filled.
 */
export const CALLBACK_CONSENT_PLACEHOLDER_VERSION = "callback-consent-2026-12-v1" as const;
export const CALLBACK_CONSENT_TEXT_VERSION = "callback-consent-2026-12-v1" as const;

export const CALLBACK_CONSENT_LABEL =
  "Optional. I agree that StorenTech AI may call and text me at the phone number above about my request and about StorenTech AI's services, including with an automated dialing system, a prerecorded or artificial (AI-generated) voice, and automated text messages. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out or HELP for help. Consent is not a condition of any purchase.";

export const CALLBACK_CONSENT_SELLER_LINE = `Seller: ${LEGAL_ENTITY_NAME}, ${LEGAL_ENTITY_ADDRESS} (StorenTech AI), Orange County, California. See our Privacy Policy.`;

export function callbackConsentShownText() {
  return `${CALLBACK_CONSENT_LABEL} ${CALLBACK_CONSENT_SELLER_LINE}`;
}

export function callbackConsentSnapshot() {
  return {
    version: CALLBACK_CONSENT_TEXT_VERSION,
    text: callbackConsentShownText(),
  };
}
