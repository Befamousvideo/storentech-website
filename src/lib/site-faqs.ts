export type SiteFaq = {
  question: string;
  answer: string;
};

export const siteFaqs = [
  {
    question: "What does StorenTech AI do?",
    answer:
      "StorenTech AI is an AI automation company in Orange County, California. We find where a small business loses calls, leads and hours, then build and run automations such as voice agents, website chat, follow-up and booking.",
  },
  {
    question: "Who does StorenTech AI work with?",
    answer:
      "Busy service businesses such as law firms, contractors, restaurants, dental and med spa practices, insurance, wealth and mortgage firms and other professional services, in Orange County and beyond.",
  },
  {
    question: "What kinds of automations can StorenTech AI build?",
    answer:
      "Voice agents that answer missed calls, website chat, fast follow-up on new leads, appointment booking, and inbox and admin work. Every project starts with an AI Opportunity Map so you build what pays first.",
  },
  {
    question: "How do I get started?",
    answer:
      "Start with an AI Opportunity Map, a paid written report that shows where your business loses time and money and which automations pay back first. AI Opportunity Maps start at $1,000. You can book a call if you would like to talk first.",
  },
  {
    question: "What is an AI Opportunity Map?",
    answer:
      "An AI Opportunity Map is a comprehensive deep-dive report on your business. It shows where time and revenue leak, which automations pay back first, and gives you a Build Plan to keep. Each Map includes an Automation ROI Analysis.",
  },
  {
    question: "What does it cost?",
    answer:
      "AI Opportunity Maps start at $1,000. We confirm the final price with you once we understand your business.",
  },
  {
    question: "What happens after the Map?",
    answer:
      "You decide. The report is yours to keep. You can build from it with us or take it anywhere you like.",
  },
  {
    question: "Will my team still make the important decisions?",
    answer:
      "Yes. AI takes the repetitive work, like missed calls, follow-up and admin, so your people have time for customers. Important decisions still pass through a person.",
  },
  {
    question: "Is Super Intelligence (SI) different from AI?",
    answer:
      "For a business, it's the same family of tools under a newer name. What matters is where it saves time or brings in revenue, and that's what an AI Opportunity Map shows you.",
  },
] as const satisfies readonly SiteFaq[];

export const servicesFaqs = [
  {
    question: "What services does StorenTech AI offer?",
    answer:
      "StorenTech AI builds voice agents, website chat, follow-up and CRM automation, booking, admin automation, marketing and advertising for small businesses in Orange County, California.",
  },
  {
    question: "Where should I start?",
    answer:
      "Start with an AI Opportunity Map. It is a paid, written report that shows where your business loses time and money and which automations pay back first. AI Opportunity Maps start at $1,000.",
  },
  {
    question: "What is private and local AI?",
    answer:
      "It means running AI on hardware set up for you, instead of sending everything to an outside AI service. It is an add-on for businesses where privacy matters most, after the first automations are paying off.",
  },
] as const satisfies readonly SiteFaq[];

export const siFaq = siteFaqs.find((item) =>
  item.question.includes("Super Intelligence"),
)!;

export function siteFaqPageLd(faqs: readonly SiteFaq[] = siteFaqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
