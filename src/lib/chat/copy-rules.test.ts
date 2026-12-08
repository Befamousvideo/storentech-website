import { describe, expect, it } from "vitest";
import {
  bookCallReply,
  bookingReply,
  buildPaidReply,
  canonicalMapReply,
  consultOfferReply,
  contactPaymentReply,
  founderReply,
  getStartedReply,
  injectionReply,
  mapNotFreeReply,
  offTopicReply,
  publishedPriceReply,
  rateLimitReply,
  retainerReply,
  turnLimitReply,
  unknownReply,
} from "@/lib/chat/guardrails";
import { CHAT_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";
import { mapCalledFirstStep } from "@/lib/chat/offer-ladder";
import { GOLDEN_TRAP_ANSWERS } from "@/lib/chat/trap-suite";
import { faqKnowledgeEntries } from "@/lib/faq-helper/knowledge";
import { answerFaqQuery } from "@/lib/faq-helper/respond";

function visitorCopies() {
  const copies: Array<[string, string]> = faqKnowledgeEntries.map((entry) => [
    `faq:${entry.id}`,
    entry.answer,
  ]);
  const guards: Array<[string, string]> = [
    ["unknownReply", unknownReply()],
    ["injectionReply", injectionReply()],
    ["offTopicReply", offTopicReply()],
    ["bookingReply", bookingReply()],
    ["contactPaymentReply", contactPaymentReply()],
    ["turnLimitReply", turnLimitReply()],
    ["rateLimitReply", rateLimitReply()],
    ["founderReply", founderReply()],
    ["publishedPriceReply", publishedPriceReply()],
    ["retainerReply", retainerReply()],
    ["consultOfferReply", consultOfferReply()],
    ["mapNotFreeReply", mapNotFreeReply()],
    ["buildPaidReply", buildPaidReply()],
    ["canonicalMapReply", canonicalMapReply()],
    ["getStartedReply", getStartedReply()],
    ["bookCallReply", bookCallReply()],
    ["faq-unsupported", answerFaqQuery("Are you PCI-DSS certified?").text],
  ];
  copies.push(...guards);
  for (const [id, answer] of Object.entries(GOLDEN_TRAP_ANSWERS)) {
    copies.push([`golden:${id}`, answer]);
  }
  return copies;
}

describe("chat copy rules", () => {
  it("never calls the Map the first step or the paid first step", () => {
    const hits: string[] = [];
    for (const [label, text] of visitorCopies()) {
      if (mapCalledFirstStep(text)) hits.push(label);
    }
    CHAT_KNOWLEDGE_BASE.split("\n").forEach((line, index) => {
      if (mapCalledFirstStep(line)) hits.push(`kb:${index + 1}`);
    });
    expect(hits).toEqual([]);
    expect(mapCalledFirstStep("After the free 15-minute call, the first paid step is an AI Opportunity Map.")).toBe(
      false,
    );
    expect(mapCalledFirstStep("The usual first step is a paid AI Opportunity Map.")).toBe(true);
    expect(mapCalledFirstStep("On this site the paid first step is the AI Opportunity Map.")).toBe(true);
  });

  it("keeps visitor replies free of semicolons so the 4-sentence cap stays honest", () => {
    const hits: string[] = [];
    for (const [label, text] of visitorCopies()) {
      if (text.includes(";")) hits.push(label);
    }
    expect(hits).toEqual([]);
  });
});
