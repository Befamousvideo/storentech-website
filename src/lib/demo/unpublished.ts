/**
 * Do not import this module from page components.
 * Bracketed notes, pending items, and draft offer copy must never render.
 */
export const UNPUBLISHED_OFFER_DRAFT =
  "Spend $2,000, pick another service on us. No charge. Order within 14 days of receiving this card.";

export const UNPUBLISHED_STRINGS = [
  UNPUBLISHED_OFFER_DRAFT,
  "[pending Vincent]",
  "[pending Vincent: 4th service unconfirmed, Vincent to approve or replace before launch]",
  "[eligible services pending Pr P]",
  "[deadline wording pending: 14 days from postmark, P.Plner confirming exact text with Vincent]",
  "[Privacy Policy link]",
  "[OFFER TERMS PENDING APPROVAL]",
  "Status: DRAFT ONLY",
  "Internal Recommendation",
  "Automation ROI Analysis",
  "DEMO ONLY.",
  "BUILT FOR YOUR",
  "Book a call.",
] as const;
