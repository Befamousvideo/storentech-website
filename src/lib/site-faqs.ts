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
    question: "How do I get started?",
    answer:
      "Start with a free 15-minute call about how your business runs. From there, an AI Opportunity Map shows what pays back first. AI Opportunity Maps start at $1,000. Want to talk it through in depth first? Book a paid 1-hour consult.",
  },
  {
    question: "What is an AI Opportunity Map?",
    answer:
      "A comprehensive deep-dive report on your business. It shows where time and revenue leak, which automations pay back first, and gives you a Build Plan to keep. Each Map includes an Automation ROI Analysis.",
  },
  {
    question: "What does it cost?",
    answer:
      "AI Opportunity Maps start at $1,000. Vincent confirms the final price once he understands your business.",
  },
  {
    question: "What happens after the Map?",
    answer:
      "You decide. The report is yours to keep. You can build from it with us or take it anywhere you like.",
  },
  {
    question: "Do my people stay in control?",
    answer:
      "No. It takes the repetitive work, like missed calls, follow-up and admin, so your people have time for customers. Important decisions still pass through a person.",
  },
  {
    question: "Is Super Intelligence (SI) different from AI?",
    answer:
      "For a business, it's the same family of tools under a newer name. What matters is where it saves time or brings in revenue, and that's what an AI Opportunity Map shows you.",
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
