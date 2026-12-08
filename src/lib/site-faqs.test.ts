import { describe, expect, it } from "vitest";
import { siteFaqPageLd, siteFaqs } from "@/lib/site-faqs";

const SI_QUESTION = "Is Super Intelligence (SI) different from AI?";
const SI_ANSWER =
  "For a business, it's the same family of tools under a newer name. What matters is where it saves time or brings in revenue, and that's what an AI Opportunity Map shows you.";

describe("site FAQs", () => {
  it("keeps the Super Intelligence Q&A verbatim as the last question", () => {
    expect(siteFaqs[0]?.question).toBe("What does StorenTech AI do?");
    expect(siteFaqs.at(-1)).toEqual({
      question: SI_QUESTION,
      answer: SI_ANSWER,
    });
    expect(siteFaqs.map((item) => item.question)).toContain(
      "Do my people stay in control?",
    );
    expect(siteFaqs.map((item) => item.question)).toContain("How do I get started?");
    expect(
      siteFaqs.filter((item) => item.answer.includes("1-hour consult")),
    ).toHaveLength(1);
    expect(
      siteFaqs.find((item) => item.question === "How do I get started?")?.answer,
    ).toBe(
      "Start with a free 15-minute call about how your business runs. From there, an AI Opportunity Map shows what pays back first. AI Opportunity Maps start at $1,000. Want to talk it through in depth first? Book a paid 1-hour consult.",
    );
  });

  it("builds FAQPage JSON-LD from the same visible Q&As", () => {
    const faqLd = siteFaqPageLd();

    expect(faqLd["@type"]).toBe("FAQPage");
    expect(faqLd.mainEntity).toHaveLength(siteFaqs.length);
    for (const [index, item] of siteFaqs.entries()) {
      expect(faqLd.mainEntity[index]).toEqual({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      });
    }
    expect(faqLd.mainEntity.at(-1)?.name).toBe(SI_QUESTION);
    expect(faqLd.mainEntity.at(-1)?.acceptedAnswer.text).toBe(SI_ANSWER);
  });
});
