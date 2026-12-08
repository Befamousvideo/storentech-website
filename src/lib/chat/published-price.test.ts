import { describe, expect, it } from "vitest";
import {
  bookCallReply,
  bookingReply,
  buildPaidReply,
  canonicalMapReply,
  consultOfferReply,
  getStartedReply,
  contactPaymentReply,
  founderReply,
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
import { MAP_PRICE_LINE } from "@/lib/chat/map-answer";
import { buildChatInstructions } from "@/lib/chat/prompt";
import { GOLDEN_TRAP_ANSWERS } from "@/lib/chat/trap-suite";
import { faqKnowledgeEntries } from "@/lib/faq-helper/knowledge";
import { answerFaqQuery } from "@/lib/faq-helper/respond";

const EXACT_MAP_PRICE = "AI Opportunity Maps start at $1,000.";

function strayThousandLines(label: string, text: string) {
  const leftover = text.split(EXACT_MAP_PRICE).join("");
  return (leftover.match(/[^\n]*\$\s?1,?000[^\n]*/g) ?? []).map(
    (line) => `${label}: ${line.trim()}`,
  );
}

describe("published Map price phrase", () => {
  it("is the exact MAP_PRICE_LINE", () => {
    expect(MAP_PRICE_LINE).toBe(EXACT_MAP_PRICE);
  });

  it("fails if any scripted FAQ or guard answer or KB line uses $1,000 without the exact phrase", () => {
    const hits: string[] = [];

    for (const entry of faqKnowledgeEntries) {
      hits.push(...strayThousandLines(`faq:${entry.id}`, entry.answer));
    }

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
      ["getStartedReply", getStartedReply()],
      ["bookCallReply", bookCallReply()],
      ["canonicalMapReply", canonicalMapReply()],
      ["faq-unsupported", answerFaqQuery("Are you PCI-DSS certified?").text],
    ];
    for (const [label, text] of guards) {
      hits.push(...strayThousandLines(label, text));
    }

    CHAT_KNOWLEDGE_BASE.split("\n").forEach((line, index) => {
      hits.push(...strayThousandLines(`kb:${index + 1}`, line));
    });
    hits.push(...strayThousandLines("prompt", buildChatInstructions(CHAT_KNOWLEDGE_BASE)));

    for (const [id, answer] of Object.entries(GOLDEN_TRAP_ANSWERS)) {
      hits.push(...strayThousandLines(`golden:${id}`, answer));
    }

    expect(hits).toEqual([]);
  });
});
