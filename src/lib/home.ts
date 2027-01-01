import { site } from "@/lib/site";

/** Generic private/local AI copy. Services page only — never the homepage. */
export const homeCopy = {
  headline: "Your data stays yours",
  subhead:
    "For when privacy matters, AI that runs on hardware we set up for you, available after the first automations are paying off.",
  proof:
    "It means running AI on hardware set up for you, instead of sending everything to an outside AI service.",
  dataTitle: "Your data stays yours",
  dataBody:
    "Your client and business data does not have to be sent to an outside AI service to get the work done. The work stays in-house and you keep ownership and control of the data.",
} as const;

export const HOME_META_TITLE =
  "AI Automation for Orange County Businesses | StorenTech AI";
export const HOME_META_DESCRIPTION =
  "StorenTech AI finds where Orange County businesses lose calls, leads and hours, and which automations pay back first. AI Opportunity Maps start at $1,000.";

/** Tony #5 definitional sentence, used in homepage ProfessionalService JSON-LD. */
export const HOME_JSON_LD_DESCRIPTION =
  "StorenTech AI is an AI automation company in Orange County, California. We build voice agents, website chat, follow-up and booking automations for small businesses, and every client starts with an AI Opportunity Map.";

export const homeHero = {
  kicker: "AI automation for small businesses",
  headline:
    "Find where your business leaks time and money. Then automate what pays first.",
  subhead:
    "StorenTech AI is an AI automation company in Orange County, California. We build voice agents, website chat, follow-up and booking automations for small businesses, and every client starts with an AI Opportunity Map. StorenTech AI starts every client with an AI Opportunity Map. It's a paid, comprehensive deep-dive report on how your business runs today. It shows where calls, follow-ups and admin work slip, which automations pay back first, and gives you a Build Plan you keep. AI Opportunity Maps start at $1,000.",
  servicesLink: "See all services",
  sarahKicker: "Talk to Sarah",
  sarahSecondary:
    "Leave a message or request a callback. We map the work before anyone prices ongoing help.",
} as const;

export const homeWhatWeAutomate = [
  {
    id: "missed-calls",
    title: "What happens when you can't answer the phone?",
    body: "When you're with a client, on a job site or closed for the night, an AI voice agent picks up, takes the caller's details and passes them to the right person. The goal is fewer voicemails and fewer callers moving on to the next company.",
    link: {
      href: "/blog/ai-voice-agent-small-business",
      label: "See what a voice agent can do for a small business",
    },
  },
  {
    id: "follow-up",
    title: "How do new leads get a quick reply?",
    body: "Every web, call and chat lead gets a quick, polite reply and a clear next step. So interested people are less likely to go cold while you're busy.",
  },
  {
    id: "booking",
    title: "How do appointments get booked without the back and forth?",
    body: "Appointments land on your real calendar, using the rules you already use, like new versus existing clients.",
  },
  {
    id: "admin",
    title: "What admin work can AI take off your plate?",
    tagline: "Less admin, more of your day",
    body: "Inbox sorting, CRM updates, reminders and a weekly summary of what needs your attention are the first jobs we take off your plate.",
  },
] as const;

export const homeBridge = {
  before: "Not sure which of these to start with? That is what an ",
  linkLabel: "AI Opportunity Map",
  href: "/opportunity",
  after: " is for.",
  text: "Not sure which of these to start with? That is what an AI Opportunity Map is for.",
} as const;

export const homeMapValue = {
  heading: "What do you get with an AI Opportunity Map?",
  bullets: [
    "A deep-dive report on your business, not a quick assessment or a generic checklist.",
    "It usually runs over 40 pages and includes an Automation ROI Analysis.",
    "It shows where time and money are leaking and which automations pay back first.",
    "A clear Build Plan for what to do next.",
    "The report is yours to keep. Shop it around, or hire StorenTech to build it. We'll confidently compete for your business.",
  ],
  link: {
    href: "/opportunity",
    label: "See what is inside an AI Opportunity Map",
  },
  trust:
    "StorenTech AI is based in Orange County, California. Your people stay in the loop on everything we build.",
} as const;

export const homeHowItWorks = {
  heading: "How does it work?",
  steps: [
    {
      n: "01",
      title: "AI Opportunity Map",
      body: `You start with an interview about how your business runs. We turn it into a written report with an Automation ROI Analysis. ${site.offer.priceLine}`,
    },
    {
      n: "02",
      title: "Build Plan",
      body: "The report ends with a clear plan, in order of what pays back first. It's yours to keep, whoever builds it.",
    },
    {
      n: "03",
      title: "Build and run what pays",
      body: "If you want us to, we build the automations and keep them running. Your people stay in the loop.",
    },
  ],
} as const;

export const homePeople = {
  id: "people",
  title: "Will a person still make the important calls?",
  body: "AI does the repetitive work. Your people keep the conversations and decisions that need a human. Anything important goes through a person first.",
} as const;

export const homeCosts = {
  id: "costs",
  title: "How do you keep AI costs predictable?",
  body: "Routine jobs run on lower-cost AI models and harder ones on stronger models, and we track what each result costs. Your AI Opportunity Map puts the cost of an automation next to what it returns, so you decide before you build anything.",
  mapLinkLabel: "Your AI Opportunity Map",
  mapHref: "/opportunity",
} as const;

export const homeTrust = [homePeople, homeCosts] as const;

export const homeWhoWeHelp = {
  heading: "Who does StorenTech AI help?",
  line: "Law firms, contractors, restaurants and other busy service businesses in Orange County and beyond.",
  pills: [
    { label: "Law firms", href: "/law" },
    { label: "Contractors and home services", href: "/contractors" },
    { label: "Restaurants" },
    { label: "Dental and med spa" },
    { label: "Insurance" },
    { label: "Wealth and mortgage" },
    { label: "Professional services" },
    { label: "Manufacturing, when the project is right" },
  ],
} as const;

export const homeServicesBand = {
  heading: "What else can StorenTech AI build?",
  line: "Voice agents, website chat, follow-up, booking and more",
  browse: "Browse everything we build after the Map.",
  link: "See all services",
} as const;

export const homeFinalCta = {
  heading: "Find out where it pays first",
  body: "Start with an AI Opportunity Map, a written report that shows what to fix first. AI Opportunity Maps start at $1,000.",
} as const;

/** Combined automation + trust sections, for tests that walk the page in order. */
export const homeAutomations = [
  ...homeWhatWeAutomate.map(({ id, title, body }) => ({ id, title, body })),
  ...homeTrust.map(({ id, title, body }) => ({ id, title, body })),
] as const;
