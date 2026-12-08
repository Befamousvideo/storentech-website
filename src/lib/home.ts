import { site } from "@/lib/site";

/** Spark / private local AI copy. Services page only — never the homepage. */
export const homeCopy = {
  headline: "Keep the cost down. Keep security high. Keep your data yours.",
  subhead:
    "StorenTech AI is a full service AI consultancy. We design, build, and run private AI agents and the harnesses around them, for teams with more complicated setups who need costs kept in check, security kept high, and their data kept in-house.",
  proof:
    "StorenTech runs a local AI data center with AI agents, built on NVIDIA DGX Spark (GB10 Grace Blackwell) hardware we own and operate.",
  dataTitle: "Your data stays yours",
  dataBody:
    "Your client and business data does not have to be sent to an outside AI service to get the work done. We run a local AI data center with agents, so the work stays in-house and you keep ownership and control of the data.",
} as const;

export const HOME_META_TITLE =
  "AI Automation for Orange County Businesses | StorenTech AI";
export const HOME_META_DESCRIPTION =
  "StorenTech AI finds where your Orange County business loses calls, leads and hours, then builds what pays. AI Opportunity Maps start at $1,000.";

/** Tony #5 definitional sentence, used only in homepage ProfessionalService JSON-LD. */
export const HOME_JSON_LD_DESCRIPTION =
  "StorenTech AI is an AI automation company in Orange County, California. We build voice agents, website chat, follow-up and booking automations for small businesses, and every client starts with an AI Opportunity Map.";

export const homeHero = {
  kicker: "AI automation for small businesses",
  headline:
    "Find where your business leaks time and money. Then fix what pays first.",
  subhead:
    "StorenTech AI starts every client with an AI Opportunity Map. It's a paid, comprehensive deep-dive report on how your business runs today. It shows where calls, follow-ups and admin work slip, which automations pay back first, and gives you a Build Plan you keep. AI Opportunity Maps start at $1,000.",
  servicesLink: "See all services",
  sarahKicker: "Talk to Sarah",
  sarahSecondary:
    "Leave a message or request a callback. We map the work before anyone prices ongoing help.",
} as const;

export const homeAutomations = [
  {
    id: "missed-calls",
    title: "Missed calls, answered",
    body: "When you're with a client, on a job site or closed for the night, an AI voice agent picks up, takes the caller's details and passes them to the right person. The goal is fewer voicemails and fewer callers moving on to the next company.",
  },
  {
    id: "follow-up",
    title: "Faster follow-up",
    body: "Every web, call and chat lead gets a quick, polite reply and a clear next step. So interested people are less likely to go cold while you're busy.",
  },
  {
    id: "booking",
    title: "Booking without the back and forth",
    body: "Appointments land on your real calendar, using the rules you already use, like new versus existing clients.",
  },
  {
    id: "admin",
    title: "Less admin, more of your day",
    body: "Inbox sorting, CRM updates, reminders and a weekly summary of what needs your attention are the first jobs we take off your plate.",
  },
  {
    id: "people",
    title: "People stay in the loop",
    body: "AI does the repetitive work. Your people keep the conversations and decisions that need a human. Anything important goes through a person first.",
  },
  {
    id: "costs",
    title: "AI costs you can predict",
    body: "Routine jobs run on lower-cost AI models and harder ones on stronger models, and we track what each result costs. Your AI Opportunity Map puts the cost of an automation next to what it returns, so you decide before you build anything.",
  },
] as const;

export const homeMapValue = {
  heading: "What you get with an AI Opportunity Map",
  bullets: [
    "A deep-dive report on your business, not a quick assessment or a generic checklist.",
    "It usually runs over 40 pages and includes an Automation ROI Analysis.",
    "It shows where time and money are leaking and which automations pay back first.",
    "A clear Build Plan for what to do next.",
    "The report is yours to keep. Shop it around, or hire StorenTech to build it. We'll confidently compete for your business.",
  ],
  trust:
    "Based in Orange County, CA. Your people stay in the loop on everything we build.",
} as const;

export const homeHowItWorks = {
  heading: "How it works",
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

export const homeWhoWeHelp = {
  heading: "Built for service businesses",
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
  heading: "Voice agents, website chat, follow-up, booking and more",
  line: "Browse everything we build after the Map.",
  link: "See all services",
} as const;

export const homeFinalCta = {
  heading: "Find out where it pays first",
  body: "Start with an AI Opportunity Map. AI Opportunity Maps start at $1,000.",
} as const;
