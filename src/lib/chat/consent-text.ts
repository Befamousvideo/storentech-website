import { legalEntitySellerLine } from "@/lib/privacy-placeholders";

/**
 * Exact TCPA consent copy shown on the callback form. Store by version, not client text.
 * Bump CALLBACK_CONSENT_TEXT_VERSION whenever this string changes, including when
 * LEGAL_ENTITY_NAME or LEGAL_ENTITY_ADDRESS placeholders are filled.
 */
export const CALLBACK_CONSENT_PLACEHOLDER_VERSION = "callback-consent-2026-12-v1" as const;
export const CALLBACK_CONSENT_TEXT_VERSION = "callback-consent-2026-12-v1" as const;

export const CALLBACK_CONSENT_LABEL =
  "Optional. I agree that StorenTech AI may call and text me at the phone number above about my request and about StorenTech AI's services, including with an automated dialing system, a prerecorded or artificial (AI-generated) voice, and automated text messages. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out or HELP for help. Consent is not a condition of any purchase.";

export const CALLBACK_CONSENT_SELLER_LINE = (() => {
  const seller = legalEntitySellerLine();
  return seller
    ? `Seller: ${seller} (StorenTech AI), Orange County, California. See our Privacy Policy.`
    : "";
})();

export function callbackConsentShownText() {
  const seller = CALLBACK_CONSENT_SELLER_LINE.trim();
  return seller
    ? `${CALLBACK_CONSENT_LABEL} ${seller}`
    : `${CALLBACK_CONSENT_LABEL} See our Privacy Policy.`;
}

export function callbackConsentSnapshot() {
  return {
    version: CALLBACK_CONSENT_TEXT_VERSION,
    text: callbackConsentShownText(),
  };
}
