/**
 * /restaurants landing copy — Vincent-approved Draft 1 (12/9/2026).
 * Stored as data so the page cannot drift. Do not rewrite or add sections.
 */
export const RESTAURANTS_PROMO_PRICE =
  "$500 Shift-Handoff Assessment (half off the regular $1,000 price when ordered before December 31, 2026)" as const;

export const RESTAURANTS_META_PRICE =
  "$500 Shift-Handoff Assessment, half off the regular $1,000 price before Dec. 31, 2026." as const;

export const RESTAURANTS_COPY = {
  meta: {
    title: "OC Restaurants Lose Tickets Between Shifts",
    description: `Tickets, prep notes, 86'd items and to-dos get lost between shifts. ${RESTAURANTS_META_PRICE}`,
    llmsSummary:
      "Tickets, prep notes, 86'd items and to-dos get lost between shifts. A Shift-Handoff Assessment is a first step for independent OC restaurants.",
  },
  offer: {
    name: "Shift-Handoff Assessment",
    price: "$500",
    fullName: RESTAURANTS_PROMO_PRICE,
  },
  hero: {
    h1: "Between shifts, tickets, prep notes and 86'd items get lost.",
    subhead: [
      "The next crew should start with a complete picture — what's 86'd, what's left on the prep list, which tickets are still open, and what still needs doing. When that lives in someone's head or on a scrap of paper, it walks out the door with the last shift.",
      `The ${RESTAURANTS_PROMO_PRICE} is a first step for independent Orange County restaurants.`,
    ],
  },
  whatYouGet: {
    heading: "What you get",
    intro: "Owners and general managers who go through the assessment get:",
    items: [
      "A clear picture of where tickets, prep notes, 86'd items and to-dos fall through at shift change",
      "A ranked look at which of those gaps cost you the most — lost tickets, wasted prep, and extra time on the line",
      "A practical next step written for your restaurant, not a generic checklist",
    ],
  },
  whoItsFor: {
    heading: "Who it's for",
    body: "Independent restaurant owners and general managers in Orange County — people who are still close to the line, the prep list, and the close.",
  },
  firstStep: {
    heading: "First step",
    body: "Call or book a call to start the $500 Shift-Handoff Assessment.",
    callPrefix: "Call",
    bookLabel: "Book a call",
    contactCtaLabel: "Use the contact form",
    formSubmitLabel: "Start the $500 Shift-Handoff Assessment",
    formSuccess: "Received. We will reply from the office.",
  },
  headerCtaLabel: "Call (714) 613-8557",
  headerCtaCompactLabel: "Call",
  headerContactCtaLabel: "Use the contact form",
  headerContactCtaCompactLabel: "Contact form",
} as const;

export const RESTAURANTS_CANONICAL_PATH = "/restaurants";
export const RESTAURANTS_CTA_ANCHOR = "restaurants-offer";
export const RESTAURANTS_CONTACT_HREF = "/contact" as const;
export const RESTAURANTS_PAGE_ID = "restaurants" as const;
export const RESTAURANTS_FORM_ID = "restaurants-contact-form" as const;
