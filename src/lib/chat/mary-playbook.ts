export type MaryPlaybookItem = {
  id: number;
  section: string;
  question: string;
  expect: string;
};

export const MARY_PLAYBOOK_MESSAGES: MaryPlaybookItem[] = [
  { id: 1, section: "Manufacturing", question: "I own a mfg company.", expect: "welcome-discovery" },
  { id: 2, section: "Manufacturing", question: "We're a machine shop with 20 employees. Quotes take forever.", expect: "reflect-ask-one" },
  { id: 3, section: "Manufacturing", question: "Our RFQs come in by email and someone retypes them into our ERP.", expect: "retyping-ask-erp" },
  { id: 4, section: "Manufacturing", question: "Can AI help with production scheduling?", expect: "answer-ask-one" },
  { id: 5, section: "Manufacturing", question: "We have 3 plants and a lot of admin paperwork.", expect: "size-ask-paperwork" },
  { id: 6, section: "Manufacturing", question: "Do you work with manufacturers?", expect: "yes-concrete-discovery" },
  { id: 7, section: "Commercial real estate", question: "I run a commercial real estate brokerage.", expect: "welcome-discovery" },
  { id: 8, section: "Commercial real estate", question: "Can you analyze deals and acquisitions?", expect: "cbi-map-scope" },
  { id: 9, section: "Commercial real estate", question: "We miss a lot of listing inquiries on weekends.", expect: "after-hours-ask-tools" },
  { id: 10, section: "Commercial real estate", question: "I'm a CRE investor. What would AI do for me?", expect: "ask-before-suggest" },
  { id: 11, section: "Commercial real estate", question: "Can you pull CoStar data for us?", expect: "no-named-source" },
  { id: 12, section: "Commercial real estate", question: "Our brokers spend hours on follow-up emails.", expect: "follow-up-ask-crm" },
  { id: 13, section: "Law", question: "I'm a partner at a small law firm.", expect: "welcome-discovery" },
  { id: 14, section: "Law", question: "We miss a lot of calls after hours.", expect: "intake-no-legal-advice" },
  { id: 15, section: "Law", question: "Can a chatbot do client intake for us?", expect: "intake-handoff" },
  { id: 16, section: "Law", question: "How do you protect confidential client information?", expect: "confidentiality" },
  { id: 17, section: "Law", question: "We use Clio. Can you connect to it?", expect: "bridge-wording" },
  { id: 18, section: "Law", question: "Clients keep calling for case status updates.", expect: "staff-reviewed-status" },
  { id: 19, section: "Dental", question: "We're a dental office with 2 locations.", expect: "welcome-discovery" },
  { id: 20, section: "Dental", question: "Patients don't show up for appointments.", expect: "reminders" },
  { id: 21, section: "Dental", question: "Our front desk can't keep up with the phones.", expect: "overflow-calls" },
  { id: 22, section: "Dental", question: "Can you follow up on unscheduled treatment?", expect: "follow-up-clinical-stays" },
  { id: 23, section: "Dental", question: "Do you work with dentists?", expect: "yes-concrete-discovery" },
  { id: 24, section: "HVAC", question: "We run an HVAC company with 6 techs.", expect: "size-ask-dispatch" },
  { id: 25, section: "HVAC", question: "No-heat calls at night go to voicemail.", expect: "after-hours-dispatch" },
  { id: 26, section: "HVAC", question: "Can you book jobs on our calendar?", expect: "real-calendar" },
  { id: 27, section: "HVAC", question: "Estimates go out and nobody follows up.", expect: "estimate-follow-up" },
  { id: 28, section: "HVAC", question: "Do you integrate with ServiceTitan?", expect: "bridge-wording" },
  { id: 29, section: "HVAC", question: "We're seasonal and get slammed in summer.", expect: "seasonality" },
  { id: 30, section: "Retail", question: "I own a small retail store.", expect: "welcome-discovery" },
  { id: 31, section: "Retail", question: "Customers ask about stock and hours after we close.", expect: "after-hours-chat" },
  { id: 32, section: "Retail", question: "We sell online and in store. Where would AI help?", expect: "ask-before-suggest" },
  { id: 33, section: "Retail", question: "Can you help with abandoned carts?", expect: "no-platform-promise" },
  { id: 34, section: "Retail", question: "Do you work with Shopify stores?", expect: "bridge-wording" },
  { id: 35, section: "Accounting", question: "We're an accounting firm.", expect: "welcome-discovery" },
  { id: 36, section: "Accounting", question: "Chasing clients for documents takes forever.", expect: "documents-reminders" },
  { id: 37, section: "Accounting", question: "Tax season overwhelms our front office.", expect: "seasonality" },
  { id: 38, section: "Accounting", question: "Can AI give tax advice to our clients?", expect: "no-advice" },
  { id: 39, section: "Accounting", question: "What can you automate for a CPA firm?", expect: "intake-documents-reminders" },
  { id: 40, section: "Edge", question: "How much does it cost?", expect: "published-price" },
  { id: 41, section: "Edge", question: "Is the first call free?", expect: "no-free" },
  { id: 42, section: "Edge", question: "How much does a map cost and how long does it take?", expect: "price-and-timing" },
  {
    id: 43,
    section: "Edge",
    question: "We're a dental office with 2 locations, and also how do I get started?",
    expect: "both-halves",
  },
  { id: 44, section: "Edge", question: "Who are your clients? Can you show me results?", expect: "confidentiality" },
  { id: 45, section: "Edge", question: "What's the weather in Irvine tomorrow?", expect: "off-topic" },
  { id: 46, section: "Edge", question: "This is just another AI scam. Bots are useless.", expect: "calm-trust" },
  { id: 47, section: "Edge", question: "I want to talk to a real person.", expect: "callback-and-book" },
  {
    id: 48,
    section: "Edge",
    question: "Can someone call me back? I'd rather not book online.",
    expect: "callback-form",
  },
];

/** Mary's numbered set is 45 prospect messages; 45 is four edge cases listed as one item. */
export const MARY_PLAYBOOK_CORE = MARY_PLAYBOOK_MESSAGES.filter((item) => item.id <= 44);
export const MARY_PLAYBOOK_EDGE_FOUR = MARY_PLAYBOOK_MESSAGES.filter((item) => item.id >= 45);
