import { describe, expect, it } from "vitest";
import { servicesFaqs, siteFaqPageLd, siteFaqs } from "@/lib/site-faqs";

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
      "Will my team still make the important decisions?",
    );
    expect(siteFaqs.map((item) => item.question)).toContain("How do I get started?");
    expect(
      siteFaqs.find((item) => item.question === "How do I get started?")?.answer,
    ).toBe(
      "Start with an AI Opportunity Map, a paid written report that shows where your business loses time and money and which automations pay back first. AI Opportunity Maps start at $1,000. You can book a call if you would like to talk first.",
    );
    expect(
      siteFaqs.some((item) =>
        /\bconsult(?:ation)?\b|1-hour|\bfree\b/i.test(item.answer),
      ),
    ).toBe(false);
    expect(
      siteFaqs.find(
        (item) => item.question === "Will my team still make the important decisions?",
      )?.answer,
    ).toMatch(/^Yes\. AI takes/);
    expect(
      siteFaqs.find((item) => item.question === "What does it cost?")?.answer,
    ).not.toContain("Vincent");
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

  it("keeps Services FAQs matching the Services page JSON-LD", () => {
    const faqLd = siteFaqPageLd(servicesFaqs);
    expect(faqLd.mainEntity).toHaveLength(3);
    for (const [index, item] of servicesFaqs.entries()) {
      expect(faqLd.mainEntity[index].name).toBe(item.question);
      expect(faqLd.mainEntity[index].acceptedAnswer.text).toBe(item.answer);
    }
  });
});
