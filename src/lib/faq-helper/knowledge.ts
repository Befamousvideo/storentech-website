import { canonicalMapReply } from "@/lib/chat/map-answer";
import {
  buildPaidReply,
  callTalkReply,
  getStartedReply,
  mapNotFreeReply,
  CRE_HELP_ANSWER,
  SERVICES_ANSWER,
  TIMELINE_ANSWER,
  manufacturingHelpReply,
  mechanicalDesignReply,
} from "@/lib/chat/offer-ladder";
import { BOOKING_CTA_HREF, site } from "@/lib/site";
import { siFaq } from "@/lib/site-faqs";

export const FAQ_HELPER_KNOWLEDGE_VERSION = "2026-12-15.preview.grounded.3" as const;

export type FaqKnowledgeSource = {
  path: string;
  label: string;
};

export type FaqKnowledgeEntry = {
  id: string;
  version: typeof FAQ_HELPER_KNOWLEDGE_VERSION;
  question: string;
  answer: string;
  sources: readonly FaqKnowledgeSource[];
  matchPhrases: readonly string[];
  keywords: readonly string[];
  requiredAny: readonly (readonly string[])[];
};

const SI_FAQ = siFaq;

export const FAQ_HELPER_HANDOFF = {
  label: site.offer.bookingCta,
  hrefFrom: "BOOKING_CTA_HREF",
  href: BOOKING_CTA_HREF,
} as const;

export const faqKnowledgeEntries = [
  {
    id: "who-we-are",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "What does StorenTech AI do?",
    answer:
      "StorenTech AI is an Orange County automation firm that finds where a small business loses missed calls, slow follow-up, and admin hours, then builds voice agents, website chat, booking, and ops automation around that leak. Book a call.",
    sources: [
      { path: "src/app/about/page.tsx", label: "About" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "what does storentech",
      "what is storentech",
      "who is storentech",
      "who are you",
      "what do you do",
      "what does your firm",
      "tell me about storentech",
    ],
    keywords: ["storentech", "firm", "company", "automation"],
    requiredAny: [
      ["storentech"],
      ["who", "you"],
      ["what", "do"],
      ["what", "firm"],
      ["about", "storentech"],
    ],
  },
  {
    id: "opportunity-map",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "What is an AI Opportunity Map?",
    answer: canonicalMapReply(),
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/app/opportunity/page.tsx", label: "Opportunity Map" },
      { path: "src/app/how-it-works/page.tsx", label: "How it works" },
    ],
    matchPhrases: [
      "opportunity map",
      "opportunity mapping",
      "automation roi analysis",
      "what is the map",
      "what's the map",
    ],
    keywords: ["opportunity", "map", "analysis", "leaks"],
    requiredAny: [
      ["opportunity", "map"],
      ["opportunity", "mapping"],
      ["roi", "analysis"],
      ["what", "map"],
    ],
  },
  {
    id: "how-it-works",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "How does working with StorenTech start?",
    answer: getStartedReply(),
    sources: [
      { path: "src/app/how-it-works/page.tsx", label: "How it works" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "how it works",
      "how does it work",
      "how do you work",
      "how we start",
      "how do i start",
      "how does working",
      "working with you",
      "get started",
      "three moves",
      "engagement steps",
    ],
    keywords: ["works", "process", "start", "steps", "engagement", "working"],
    requiredAny: [
      ["how", "work"],
      ["how", "start"],
      ["how", "process"],
      ["three", "moves"],
      ["engagement"],
    ],
  },
  {
    id: "map-price",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "How much is an AI Opportunity Map?",
    answer: `AI Opportunity Maps start at ${site.prices.analysisTypical}. That Map ranks missed calls, follow-up, booking, and ops automation before we build. We do not publish build, retainer, or other project prices here. Book a call.`,
    sources: [
      { path: "src/app/how-it-works/page.tsx", label: "How it works" },
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/app/about/page.tsx", label: "About" },
    ],
    matchPhrases: [
      "how much is the map",
      "how much does the map",
      "how much does it cost",
      "what does it cost",
      "how much is it",
      "map cost",
      "map fee",
      "opportunity map cost",
      "opportunity map price",
      "starting at $1,000",
      "starting at 1000",
    ],
    keywords: ["cost", "price", "fee", "much", "1000", "$1,000"],
    requiredAny: [
      ["map", "cost"],
      ["map", "price"],
      ["map", "fee"],
      ["map", "much"],
      ["analysis", "cost"],
      ["analysis", "price"],
      ["opportunity", "cost"],
      ["opportunity", "price"],
      ["how", "much"],
      ["how", "cost"],
      ["what", "cost"],
      ["what", "price"],
    ],
  },
  {
    id: "services",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "What services do you offer?",
    answer: SERVICES_ANSWER,
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/app/how-it-works/page.tsx", label: "How it works" },
      { path: "src/app/opportunity/page.tsx", label: "Opportunity Map" },
    ],
    matchPhrases: [
      "your services",
      "about your services",
      "what services",
      "what can you tell me about your services",
      "tell me about your services",
    ],
    keywords: ["services", "service", "offer", "offers"],
    requiredAny: [
      ["your", "services"],
      ["about", "services"],
      ["what", "services"],
      ["tell", "services"],
    ],
  },
  {
    id: "build-plan",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "What happens after the map?",
    answer:
      "After the Map you keep the written ranking. Then we can build the first voice agent, website chat, follow-up, or intake workflow, and later add monthly AI support if you want us to run it. Book a call.",
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/app/opportunity/page.tsx", label: "Opportunity Map" },
    ],
    matchPhrases: [
      "build plan",
      "after the map",
      "what do you build",
      "what happens after",
    ],
    keywords: ["build", "plan", "after", "voice", "chat"],
    requiredAny: [
      ["build", "plan"],
      ["after", "map"],
      ["what", "build"],
    ],
  },
  {
    id: "retainers",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you publish retainer pricing?",
    answer:
      "After the Map we can run monthly AI support: the voice agent, website chat, follow-up, and a simple ops report of what was handled. We do not publish retainer pricing. Ongoing work is scoped after the AI Opportunity Map. Book a call.",
    sources: [
      { path: "src/app/about/page.tsx", label: "About" },
      { path: "src/app/how-it-works/page.tsx", label: "How it works" },
      { path: "src/app/work/page.tsx", label: "Work" },
    ],
    matchPhrases: [
      "retainer",
      "monthly retainer",
      "monthly retainer price",
      "retainer price",
      "monthly fee",
      "ongoing pricing",
      "partner after the map",
    ],
    keywords: ["retainer", "retainers", "ongoing", "menu"],
    requiredAny: [
      ["retainer"],
      ["retainers"],
      ["ongoing", "pric"],
      ["ongoing", "fee"],
      ["partner", "after"],
    ],
  },
  {
    id: "consult-offer",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Is the consultation free?",
    answer: callTalkReply(),
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "is the consultation free",
      "is the consult free",
      "free consult",
      "free consultation",
      "do you offer a free consult",
      "how much is a consult",
      "how much is a consultation",
      "consult price",
      "consultation cost",
      "consult first",
      "have to do the consult",
      "skip the consult",
      "is the 15-minute call free",
      "what does book a call book",
    ],
    keywords: ["consult", "consultation", "free"],
    requiredAny: [
      ["consult"],
      ["consultation"],
      ["free", "consult"],
    ],
  },
  {
    id: "map-free",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Is the Map free?",
    answer: mapNotFreeReply(),
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "is the map free",
      "is the opportunity map free",
      "free map",
      "free opportunity map",
      "is the ai opportunity map free",
    ],
    keywords: ["map", "free", "opportunity"],
    requiredAny: [
      ["map", "free"],
      ["opportunity", "free"],
    ],
  },
  {
    id: "build-paid",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Is the automation build free?",
    answer: buildPaidReply(),
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "is the automation build free",
      "is the build free",
      "free automation build",
      "free build",
      "are builds free",
    ],
    keywords: ["build", "automation", "free"],
    requiredAny: [
      ["build", "free"],
      ["builds", "free"],
      ["automation", "free"],
    ],
  },
  {
    id: "who-we-serve",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Who do you work with?",
    answer:
      "StorenTech serves small businesses of all kinds. The same leaks show up in law firms, dental offices, HVAC, retail, accounting, commercial real estate, and property management: missed calls, slow follow-up, booking, intake, and reporting. We map the leak, then build the automation that pays first. Book a call.",
    sources: [
      { path: "src/app/about/page.tsx", label: "About" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "who do you work with",
      "what industries",
      "who are your clients",
      "do you work with contractors",
      "dental",
      "med spa",
    ],
    keywords: [
      "industries",
      "contractors",
      "dental",
      "insurance",
      "manufacturing",
    ],
    requiredAny: [
      ["who", "work"],
      ["what", "industries"],
      ["contractors"],
      ["dental"],
      ["med", "spa"],
      ["insurance"],
      ["manufacturing"],
      ["who", "serve"],
    ],
  },
  {
    id: "super-intelligence",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: SI_FAQ.question,
    answer: SI_FAQ.answer,
    sources: [
      { path: "src/lib/site-faqs.ts", label: "Site FAQ" },
    ],
    matchPhrases: [
      "super intelligence",
      "is si different",
      "si different from ai",
      "si vs ai",
    ],
    keywords: ["super", "intelligence", "si"],
    requiredAny: [
      ["super", "intelligence"],
      ["si", "ai"],
      ["si", "different"],
    ],
  },
  {
    id: "humans-in-loop",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do humans stay in the loop?",
    answer: site.offer.capacity,
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/app/how-it-works/page.tsx", label: "How it works" },
    ],
    matchPhrases: [
      "human touch",
      "humans in the loop",
      "human in the loop",
      "people in the loop",
    ],
    keywords: ["human", "humans", "loop", "touch"],
    requiredAny: [
      ["human", "loop"],
      ["humans", "loop"],
      ["human", "touch"],
      ["people", "loop"],
    ],
  },
  {
    id: "confidentiality",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you publish client names?",
    answer:
      "You won't find client logos here. At StorenTech AI, privacy, security, and confidentiality come first, so we don't publish or share who our clients are, not on this site and not in meetings. We'll gladly walk you through anonymized examples of the work.",
    sources: [{ path: "src/app/about/page.tsx", label: "About" }],
    matchPhrases: [
      "client logos",
      "publish clients",
      "who are your customers",
      "case studies",
      "confidential",
    ],
    keywords: ["logos", "confidential", "privacy", "names"],
    requiredAny: [
      ["logo"],
      ["logos"],
      ["confidential"],
      ["privacy"],
      ["publish", "client"],
      ["customer", "names"],
      ["case", "stud"],
    ],
  },
  {
    id: "location",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Where is StorenTech AI based?",
    answer: `StorenTech AI is based in ${site.location.full}. We work with local service businesses and beyond on the same leaks: missed calls, follow-up, booking, and website chat. Book a call.`,
    sources: [
      { path: "src/app/about/page.tsx", label: "About" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "where are you based",
      "where is storentech",
      "where are you located",
      "where are you",
      "what city",
    ],
    keywords: ["located", "based", "where", "orange", "county"],
    requiredAny: [
      ["where", "based"],
      ["where", "located"],
      ["where", "storentech"],
      ["where", "you"],
      ["what", "city"],
      ["orange", "county", "based"],
      ["orange", "county", "located"],
      ["orange", "county", "you"],
    ],
  },
  {
    id: "timeline",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "How long does it take?",
    answer: TIMELINE_ANSWER,
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "how long",
      "how fast",
      "how soon",
      "timeline",
      "how fast can you start",
    ],
    keywords: ["long", "fast", "soon", "timeline", "start"],
    requiredAny: [
      ["how", "long"],
      ["how", "fast"],
      ["how", "soon"],
      ["timeline"],
    ],
  },
  {
    id: "contact",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "How do I contact you?",
    answer:
      "This chat cannot take your number or book a time. Book a call and we will walk through missed calls, follow-up, booking, and intake on your stack.",
    sources: [
      { path: "src/lib/chat/offer-ladder.ts", label: "Offer ladder" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: [
      "how do i contact",
      "contact you",
      "talk to someone",
      "get in touch",
    ],
    keywords: ["contact", "talk", "reach"],
    requiredAny: [
      ["contact"],
      ["talk", "someone"],
      ["get", "touch"],
    ],
  },
  {
    id: "restaurants",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you work with restaurants?",
    answer:
      "Yes. For a restaurant we typically pick up missed reservation and catering calls after hours, put waitlist and booking questions on website chat, and turn shift notes into a clean handoff so tickets do not vanish. StorenTech serves small businesses of all kinds. Book a call.",
    sources: [
      { path: "src/lib/restaurants-copy.ts", label: "Restaurants" },
      { path: "src/app/restaurants/page.tsx", label: "Restaurants page" },
    ],
    matchPhrases: ["restaurant", "restaurants"],
    keywords: ["restaurant", "restaurants", "shift"],
    requiredAny: [["restaurant"], ["restaurants"]],
  },
  {
    id: "contractors",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you work with contractors?",
    answer:
      "Yes. For contractors we typically cover after-hours and storm-season calls with an AI phone agent that takes the address, the job, and photos, then queues the lead so dispatch is not starting from voicemail. Estimate follow-up can go out the same day. Book a call.",
    sources: [
      { path: "src/lib/contractors-page.ts", label: "Contractors" },
      { path: "src/app/contractors/page.tsx", label: "Contractors page" },
    ],
    matchPhrases: ["contractor", "contractors", "hvac", "plumber"],
    keywords: ["contractor", "contractors", "hvac"],
    requiredAny: [["contractor"], ["contractors"], ["hvac"]],
  },
  {
    id: "websites",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you build websites?",
    answer:
      "Yes. After the Map we can write website pages and web apps around your offer so chat, booking, and lead capture sit on the site, not as a generic site mill. Book a call.",
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["website", "websites", "web app", "build websites"],
    keywords: ["website", "websites", "web"],
    requiredAny: [["website"], ["websites"], ["web", "app"]],
  },
  {
    id: "chatbot",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Can you add a chatbot to my site?",
    answer:
      "Yes. Website chat can answer visitor questions, capture the lead, and hand off to a person after hours, scoped after an AI Opportunity Map so it matches your real services. Book a call.",
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["chatbot", "website chat", "add a chat"],
    keywords: ["chatbot", "chat", "website"],
    requiredAny: [["chatbot"], ["website", "chat"], ["add", "chat"]],
  },
  {
    id: "follow-up",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you do sales follow-up?",
    answer:
      "Yes. Sales follow-up can reply to every new lead, turn meeting notes into tasks and email, and keep the CRM current so staff are not retyping. Book a call.",
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["follow-up", "follow up", "sales follow"],
    keywords: ["follow", "crm", "sales"],
    requiredAny: [["follow"], ["crm"]],
  },
  {
    id: "missed-calls",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Can you handle missed calls?",
    answer:
      "Yes. When you are with a client, on a job, or closed, an AI voice agent picks up, takes the details, and passes them to the right person, including after-hours booking or a callback queue. Book a call.",
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["missed calls", "voice agent", "phone agent", "after hours"],
    keywords: ["missed", "calls", "voice", "agent"],
    requiredAny: [
      ["missed", "call"],
      ["voice", "agent"],
      ["phone", "agent"],
      ["after", "hours"],
    ],
  },
  {
    id: "automations",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you do automations?",
    answer:
      "Yes. We automate the grind that steals hours: missed calls, lead follow-up, booking, website chat, intake, and ops reporting, then keep a person on exceptions. The first paid step is an AI Opportunity Map so we rank which of those to build first. Book a call.",
    sources: [
      { path: "src/lib/site.ts", label: "Site copy" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["automations", "automate", "do you do automations"],
    keywords: ["automation", "automate", "automations"],
    requiredAny: [["automation"], ["automate"], ["automations"]],
  },
  {
    id: "hvac",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Can you help an HVAC company?",
    answer:
      "Yes. For HVAC the usual leak is after-hours no-heat and no-cool calls. An AI phone agent can take the address, the symptom, and a photo, then put the job on the board so a dispatcher is not starting from a voicemail pile. Book a call.",
    sources: [
      { path: "src/lib/contractors-page.ts", label: "Contractors" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["hvac", "air conditioning", "no-heat"],
    keywords: ["hvac", "heat", "cool"],
    requiredAny: [["hvac"]],
  },
  {
    id: "law-firms",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you work with law firms?",
    answer:
      "Yes. For a law firm we typically cover after-hours intake, capture the matter type on website chat, and speed follow-up so the right leads reach a person. Status updates can be drafted for staff to send. Book a call.",
    sources: [
      { path: "src/app/about/page.tsx", label: "About" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["law firm", "law firms", "attorney"],
    keywords: ["law", "attorney", "firms"],
    requiredAny: [["law"], ["attorney"]],
  },
  {
    id: "manufacturing",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "We're a manufacturing engineering team, can AI help us?",
    answer: manufacturingHelpReply(),
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: [
      "manufacturing",
      "manufacturing engineering",
      "engineering team",
      "rfq",
    ],
    keywords: ["manufacturing", "rfq", "engineering"],
    requiredAny: [["manufactur"], ["manufacturing"], ["rfq"]],
  },
  {
    id: "mechanical-design",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you do mechanical design?",
    answer: mechanicalDesignReply(),
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: [
      "mechanical design",
      "mechanical engineering",
      "mechanical engineer",
    ],
    keywords: ["mechanical", "design", "engineering"],
    requiredAny: [["mechanical"]],
  },
  {
    id: "dental",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Do you work with dental offices?",
    answer:
      "Yes. For a dental office we typically cover the front desk after hours, confirm and remind appointments, and chase unscheduled treatment follow-up so chairs do not sit empty. Clinical questions still go to your team. Book a call.",
    sources: [
      { path: "src/app/about/page.tsx", label: "About" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: ["dental", "dentist", "dental office"],
    keywords: ["dental", "dentist"],
    requiredAny: [["dental"], ["dentist"]],
  },
  {
    id: "commercial-real-estate",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Can you help a commercial real estate firm?",
    answer: CRE_HELP_ANSWER,
    sources: [
      { path: "src/app/about/page.tsx", label: "About" },
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
    ],
    matchPhrases: [
      "commercial real estate",
      "real estate firm",
      "cre brokerage",
      "analyze deals",
      "acquisitions",
      "buy and sell",
    ],
    keywords: ["commercial", "estate", "cre", "deals", "acquisitions", "broker"],
    requiredAny: [
      ["real", "estate"],
      ["commercial"],
      ["cre"],
      ["deals"],
      ["acquisitions"],
      ["buy", "sell"],
    ],
  },
  {
    id: "property-managers",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "What do you do for property managers?",
    answer:
      "For property managers we typically take after-hours tenant calls, log maintenance requests with unit and photos, and send the work order to the right vendor instead of a morning voicemail pile. Weekly reporting can show missed calls and open tickets. Book a call.",
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/app/about/page.tsx", label: "About" },
    ],
    matchPhrases: ["property managers", "property management", "office buildings"],
    keywords: ["property", "managers", "buildings"],
    requiredAny: [["property"], ["office", "building"]],
  },
  {
    id: "tenant-requests",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Can you handle tenant maintenance requests?",
    answer:
      "Yes. Tenant maintenance can go through an AI phone or chat intake that captures the unit, the issue, and photos, then opens a work order and texts the tenant a receipt while your team handles access and vendors. Book a call.",
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/app/about/page.tsx", label: "About" },
    ],
    matchPhrases: ["tenant maintenance", "maintenance requests"],
    keywords: ["tenant", "maintenance"],
    requiredAny: [["tenant"], ["maintenance"]],
  },
  {
    id: "retail",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Can you help a retail store?",
    answer:
      "Yes. For retail we typically answer after-hours product and hours questions on website chat, follow up on abandoned inquiries, and route pickup or stock questions so the floor team is not retyping the same replies. Book a call.",
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/lib/site.ts", label: "Site copy" },
    ],
    matchPhrases: ["retail", "storefront"],
    keywords: ["retail", "store"],
    requiredAny: [["retail"], ["storefront"]],
  },
  {
    id: "accountants",
    version: FAQ_HELPER_KNOWLEDGE_VERSION,
    question: "Can you help an accounting firm?",
    answer:
      "Yes. For an accounting firm we typically take after-hours intake, collect documents through a guided chat, and remind clients of missing items so staff are not chasing inboxes. Advice and filings stay with your people. Book a call.",
    sources: [
      { path: "src/lib/chat/knowledge-base.ts", label: "Chat knowledge" },
      { path: "src/app/about/page.tsx", label: "About" },
    ],
    matchPhrases: ["accountant", "accounting firm", "cpa"],
    keywords: ["accountant", "accounting", "cpa"],
    requiredAny: [["accountant"], ["accounting"], ["cpa"]],
  },
] as const satisfies readonly FaqKnowledgeEntry[];

export type FaqKnowledgeId = (typeof faqKnowledgeEntries)[number]["id"];

export function getFaqKnowledgeEntry(id: string) {
  return faqKnowledgeEntries.find((entry) => entry.id === id);
}
