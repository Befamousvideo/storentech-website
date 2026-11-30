/**
 * /restaurants landing copy — Tony, Draft 1. Stored as data so the page
 * cannot drift. Do not rewrite, embellish, or add FAQ/extra sections.
 * Never call the offer free, complimentary, or an AI-led audit.
 */
export const RESTAURANTS_COPY = {
  meta: {
    title: "OC Restaurants Lose Tickets Between Shifts",
    description:
      "Tickets, prep notes, 86'd items and to-dos get lost between shifts. The $400 Shift-Handoff Assessment is a first step for independent OC restaurants.",
    llmsSummary:
      "Tickets, prep notes, 86'd items and to-dos get lost between shifts. A Shift-Handoff Assessment is a first step for independent OC restaurants.",
  },
  offer: {
    name: "Shift-Handoff Assessment",
    price: "$400",
    fullName: "$400 Shift-Handoff Assessment",
  },
  hero: {
    h1: "Between shifts, tickets, prep notes and 86'd items get lost.",
    subhead: [
      "The next crew should start with a complete picture — what's 86'd, what's left on the prep list, which tickets are still open, and what still needs doing. When that lives in someone's head or on a scrap of paper, it walks out the door with the last shift.",
      "The $400 Shift-Handoff Assessment is a first step for independent Orange County restaurants.",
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
    body: "Call or book a call to start the $400 Shift-Handoff Assessment.",
    callPrefix: "Call",
    bookLabel: "Book a call",
    contactCtaLabel: "Use the contact form",
    formSubmitLabel: "Start the $400 Shift-Handoff Assessment",
    formSuccess: "Received. We will reply from the office.",
  },
  headerCtaLabel: "Call [PHONE NUMBER]",
  headerCtaCompactLabel: "Call",
  headerContactCtaLabel: "Use the contact form",
  headerContactCtaCompactLabel: "Contact form",
} as const;

export const RESTAURANTS_CANONICAL_PATH = "/restaurants";
export const RESTAURANTS_CTA_ANCHOR = "restaurants-offer";
export const RESTAURANTS_CONTACT_HREF = "/contact" as const;
export const RESTAURANTS_PAGE_ID = "restaurants" as const;
export const RESTAURANTS_FORM_ID = "restaurants-contact-form" as const;
