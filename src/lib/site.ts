const DEFAULT_SITE_URL = "https://www.storentechai.com";
export const BOOKING_CTA_HREF =
  "https://calendar.app.google/7KkoctujrZtnzhjU7" as const;

const DEFAULT_INTAKE_URL = BOOKING_CTA_HREF;
const ONB1_INTAKE_URL = "https://onboarding.storentechai.com";
export const DEFAULT_INTERVIEW_URL =
  "https://onb1-demo.vercel.app/i/storentech" as const;
export const INTERVIEW_CTA_ATTR = "onb1-interview" as const;
export const INTERVIEW_UTM = {
  utm_source: "storentech-website",
  utm_medium: "cta",
  utm_campaign: "onb1-interview",
} as const;

function resolveIntakeUrl(raw: string | undefined) {
  const candidate = raw?.trim();
  return candidate || DEFAULT_INTAKE_URL;
}

function resolveAbsoluteUrl(raw: string | undefined, fallback: string) {
  const candidate = raw?.trim();
  if (!candidate) return fallback;
  try {
    return new URL(candidate).toString();
  } catch {
    return fallback;
  }
}

export function withInterviewUtm(raw: string) {
  const url = new URL(resolveAbsoluteUrl(raw, DEFAULT_INTERVIEW_URL));
  url.searchParams.set("utm_source", INTERVIEW_UTM.utm_source);
  url.searchParams.set("utm_medium", INTERVIEW_UTM.utm_medium);
  url.searchParams.set("utm_campaign", INTERVIEW_UTM.utm_campaign);
  return url.toString();
}

function resolveSiteUrl(raw: string | undefined) {
  const candidate = raw?.trim();
  if (!candidate) return DEFAULT_SITE_URL;
  try {
    return new URL(candidate).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const mapValue = {
  heading: "What you get",
  lede: "The AI Opportunity Map is a comprehensive deep-dive report on your business — not a quick assessment or a generic checklist.",
  bullets: [
    "A typical report identifies major cash and time savings and usually exceeds 40 pages.",
    "Every company that pays gets a detailed report built for its business, and keeps it.",
    "You leave with where time and money are leaking, which automations pay back first, and a clear next-step Build Plan.",
  ],
  keepLine:
    "The report is yours to keep. Shop it around, or hire StorenTech to build it. We'll confidently compete for your business.",
} as const;

export const offer = {
  primaryTitle: "AI Opportunity Map",
  explanatoryName: "Automation ROI Analysis",
  primary:
    "An AI Opportunity Map shows where time or revenue leaks, and which AI moves pay back first.",
  later:
    "After the map, the Build Plan is how we build what pays. Builds may include voice agents, website chat, operations automation, web apps, mobile apps, and custom-built solutions.",
  cta: "Start your AI Opportunity Map",
  ctaShort: "Start your map",
  interviewCta: "Start AI Opportunity Map interview",
  interviewCtaShort: "Start your map",
  bookingCta: "Book a free 15-minute call",
  priceLine: "AI Opportunity Maps start at $1,000.",
  capacity:
    "When AI takes the grind, your people get time back for the work that needs a human, so more gets done and the human touch stays where customers feel it.",
  services:
    "Map leaks first. Then the Build Plan — people still in the loop, out front with customers.",
} as const;

// Calendar booking. Secondary “Book a free 15-minute call” CTA.
export const intakeUrl = resolveIntakeUrl(process.env.NEXT_PUBLIC_INTAKE_URL);

// Start-your-map CTA: public ONB1 interview. Override with NEXT_PUBLIC_INTERVIEW_URL when it moves to a subdomain.
export const interviewUrl = resolveAbsoluteUrl(
  process.env.NEXT_PUBLIC_INTERVIEW_URL,
  DEFAULT_INTERVIEW_URL,
);
export const interviewCtaHref = withInterviewUtm(interviewUrl);

export const site = {
  name: "StorenTech AI",
  shortName: "StorenTech",
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  // Vince locked brand mark: Orbit v4 (clean) sphere only. Wordmark is text.
  brand: {
    mark: "/orbit-mark.png",
    master: "/brand/storentech-logo-orbit-2026-10-v4-clean.png",
  },
  tagline:
    "Most operators can’t see the leaks until someone maps them. We find where time or revenue hides — then fix what pays. Human touch stays.",
  brandLine:
    "StorenTech AI finds where time or revenue leaks, then fixes what pays — human touch stays. Ask Sarah anything.",
  description:
    "Most operators can’t see the leaks until someone maps them. We find where time or revenue hides — then fix what pays. Human touch stays. AI Opportunity Map. The AI Opportunity Map is a comprehensive deep-dive report on your business — not a quick assessment or a generic checklist. AI Opportunity Maps start at $1,000. Ask Sarah anything.",
  offer,
  founder: {
    name: "Vincent Jackson",
    title: "President",
  },
  location: {
    kicker: "Orange County, CA",
    region: "CA",
    country: "US",
    full: "Orange County, CA",
  },
  phones: {
    sarah: {
      // Visible number is public/sarah-phone.png only. Never render
      // digits or contact addresses in marketing DOM or page source.
      label: "Sarah",
      image: "/sarah-phone.png",
    },
  },
  contactCopy: {
    primary: "Sarah, Operator",
    secondary:
      "Prefer to talk? Call Sarah — leave a message or request a callback.",
  },
  prices: {
    analysisTypical: "$1,000",
  },
  intakeUrl,
  intakeOnb1Url: ONB1_INTAKE_URL,
  interviewUrl,
  interviewCtaHref,
} as const;

export const servicesNavItems = [
  {
    href: "/opportunity",
    label: "AI Opportunity Map (start here)",
    description:
      "A paid deep-dive report that shows where time and money leak and what to fix first.",
  },
  {
    href: "/services#voice-agents",
    label: "Missed-call and voice agents",
    description:
      "Answer every call, take the details and pass them to the right person.",
  },
  {
    href: "/services#website-chat",
    label: "Website chat",
    description:
      "Answer visitors' questions and capture their details around the clock.",
  },
  {
    href: "/services#follow-up",
    label: "Follow-up and CRM automation",
    description:
      "Reply fast to every lead and keep your CRM current without retyping.",
  },
  {
    href: "/services#booking",
    label: "Booking and scheduling",
    description:
      "Put appointments on your real calendar using your own rules.",
  },
  {
    href: "/services#admin",
    label: "Admin and operations",
    description:
      "Inbox sorting, reminders, reports and a weekly summary for the owner.",
  },
  {
    href: "/services#marketing",
    label: "Marketing",
    description:
      "Website pages, blog posts, video, LinkedIn and email, planned around your offer and written in your voice, so the right people find you and know what to do next.",
  },
  {
    href: "/services#advertising",
    label: "Advertising",
    description:
      "Ad campaigns and creative for the right account, once your first automations are paying off and you know who is worth reaching.",
  },
  {
    href: "/services#private-local-ai",
    label: "Private and local AI (add-on, last)",
    description:
      "For when privacy matters, AI that runs on hardware we set up for you, available after the first automations are paying off.",
  },
] as const;

export const nav = [
  { href: "/opportunity", label: "Opportunity Map" },
  { href: "/services", label: "Services", children: servicesNavItems },
  { href: "/work", label: "Work" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

// HOLD: Mary is drafting homepage Clients labels. Do not rewrite this list.
export const verticals = [
  "Dental and med spa",
  "Insurance",
  "Residential contractors",
  "Wealth and mortgage",
  "Professional services",
  "Home services",
  "Manufacturing, when the project is right",
] as const;

// HOLD with How it works: Mary is drafting the engagement steps. Do not rewrite yet.
export const offerSteps = [
  {
    n: "01",
    title: site.offer.primaryTitle,
    body: `${mapValue.lede} ${mapValue.bullets.join(" ")} ${site.offer.priceLine} Written map of time/revenue/risk leaks vs their software, what to fix first. Clarity before spend. Paid.`,
  },
  {
    n: "02",
    title: "Build Plan",
    body: site.offer.later,
  },
  {
    n: "03",
    title: "Partner after the map",
    body: "After the written map, we scope an ongoing partnership from the evidence — what to run, what to measure, and when to expand. Terms follow what the analysis shows. No public retainer menu on this site.",
  },
] as const;

export const retainers = [
  {
    name: "Capacity",
    price: "Scoped after the map",
    summary: "AI on the grind, once the map says it pays. Humans stay in the loop.",
    points: [
      "One production workflow on a named leak",
      "One new workflow each month",
      "Reporting the owner can actually read",
    ],
  },
  {
    name: "Growth",
    price: "Scoped after the map",
    summary: "Two workflows and a weekly operating rhythm.",
    points: [
      "Two production workflows",
      "Outbound plus inbox coverage",
      "Weekly command center with the owner",
    ],
  },
] as const;

export type WorkGroup = {
  id: string;
  label: string;
  title: string;
  lede: string;
  jobs: { title: string; body: string }[];
};

export const workGroups: WorkGroup[] = [
  {
    id: "wedge",
    label: "Wedge / front of house",
    title: "The first leak is usually the phone and the inbox.",
    lede: "Almost every SMB leaks money here. After the map, that grind is a common first build — not the whole firm, and not the AI Opportunity Map itself.",
    jobs: [
      {
        title: "Speed-to-lead + after-hours closer",
        body: "Every web, call, and chat lead is touched fast, booked or qualified. The practice is closed. The contractor is on a roof. The grind still gets covered.",
      },
      {
        title: "Website chat + voice",
        body: "The same coverage on the number you publish and the site you already have. AI does the grind humans hate. Humans stay out front with customers.",
      },
      {
        title: "Booking / appointment setting",
        body: "Holds on the real calendar, with the rules you already use for new versus existing patients or clients.",
      },
    ],
  },
  {
    id: "revenue",
    label: "Revenue",
    title: "Named pipeline work. Booked meetings, not a lead dump.",
    lede: "Once the front door holds, the next build works the follow-up grind that never quite gets finished.",
    jobs: [
      {
        title: "AI SDR / appointment-setter pod",
        body: "Outbound and inbound setting aimed at booked meetings on the calendar — not a pile of “unlimited leads.”",
      },
      {
        title: "Sales follow-up",
        body: "Meeting notes into tasks, email, and CRM. Proposal nudges. Pipeline hygiene so stalled deals do not go quiet.",
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    title: "The work that never makes the highlight reel.",
    lede: "Inbox, CRM, the Monday brief, hiring, reviews. This is how a small firm stays in the P&L after the demo.",
    jobs: [
      {
        title: "Fractional AI operations team",
        body: "Inbox triage, CRM hygiene, follow-up drafts, and a weekly ops report. The unglamorous work that always shows up in the numbers.",
      },
      {
        title: "Owner’s weekly command center",
        body: "A Monday brief: cash, pipeline, stalled deals, reviews, ads, and five actions. The owner walks in knowing what to do.",
      },
      {
        title: "Recruiting / HR screening desk",
        body: "Role posts, inbound screen, scheduling, scorecards. Screening and coordination — not legal advice.",
      },
      {
        title: "Review + reputation engine",
        body: "Google and Yelp asks, response drafts, competitor watch. Sold as an add-on or as an entry build when reputation is the leak.",
      },
    ],
  },
  {
    id: "growth",
    label: "Growth",
    title: "Available when the first build is paying.",
    lede: "These lines are part of the firm. They are not the homepage headline, and they are not year-one-only work — they are ready when the map says so.",
    jobs: [
      {
        title: "AI content + distribution",
        body: "Site, YouTube, LinkedIn, and email — a planned set of 12–20 assets, written to the offer, not a promise to “post on Instagram.”",
      },
      {
        title: "Implementation studio",
        body: "Design the workflows, connect the tools, write the routines, train the owner, and stay on as operator. Humans in the loop. AI does the grind humans hate; humans do what AI can’t.",
      },
      {
        title: "White-label fulfillment",
        body: "Other agencies keep the client relationship. We build and run the grind behind their brand.",
      },
      {
        title: "CTV / OTT creative + media",
        body: "Creative and placement through Brandzooka. A later, available line for the right account — not the hero offer.",
      },
    ],
  },
];
