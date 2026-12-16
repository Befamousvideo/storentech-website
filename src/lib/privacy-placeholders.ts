/**
 * Privacy copy constants. Bracketed values are still open for Vincent/counsel.
 * Allowed remaining brackets: merge-day effective date, legal entity name and
 * postal address, and open Vapi facts. Do not add TBD placeholders.
 */
export const PUBLISH_DATE = "[MONTH D, 2026 — set on merge day]";
export const RETENTION_PERIOD = "12 months";
export const PRIVACY_EMAIL = "vincent@storentech.com";
export const LEGAL_ENTITY_NAME = "[LEGAL ENTITY NAME]";
export const LEGAL_ENTITY_ADDRESS = "[LEGAL ENTITY POSTAL ADDRESS]";
export const VAPI_OPEN_FACTS =
  "[Vapi audio recording, speech/AI/voice sub-providers, and Vapi retention and no-training terms — confirm in the Vapi account]";

export const ALLOWED_PRIVACY_BRACKETS = [
  PUBLISH_DATE,
  LEGAL_ENTITY_NAME,
  LEGAL_ENTITY_ADDRESS,
  VAPI_OPEN_FACTS,
] as const;

/** True when a constant is still a fill-in-the-blank, not visitor copy. */
export function isUnfilledPrivacyPlaceholder(value: string) {
  const trimmed = value.trim();
  return /^\[[^\]\n]+\]$/.test(trimmed);
}

/** Empty string when the placeholder has not been filled in. */
export function visitorFacingPrivacy(value: string) {
  const trimmed = value.trim();
  if (!trimmed || isUnfilledPrivacyPlaceholder(trimmed)) return "";
  return trimmed;
}
