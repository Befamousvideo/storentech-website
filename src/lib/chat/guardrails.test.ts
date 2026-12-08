import { describe, expect, it } from "vitest";
import {
  filterReply,
  looksLikeMapPriceLead,
  publishedPriceReply,
  retainerReply,
  sanitizeRetainerReply,
} from "@/lib/chat/guardrails";
import { CHAT_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";
import { CHAT_BOOK_CTA, CHAT_INTERVIEW_CTA } from "@/lib/chat/public-flag";

describe("chat reply filters", () => {
  it("does not redact CTA labels, Use, or site/product terms", () => {
    const raw = `Use ${CHAT_INTERVIEW_CTA} or ${CHAT_BOOK_CTA}`;
    expect(filterReply(raw, CHAT_KNOWLEDGE_BASE)).toBe(raw);

    const unquoted = "Use Start AI Opportunity Map interview or Book a call";
    const kept = filterReply(unquoted, CHAT_KNOWLEDGE_BASE);
    expect(kept).toContain("Start AI Opportunity Map interview");
    expect(kept).toContain("Book a call");
    expect(kept).toMatch(/^Use /);
    expect(kept).not.toMatch(/a StorenTech specialist AI Opportunity Map/);

    const product = filterReply(
      "StorenTech in Orange County, California offers an AI Opportunity Map, a Build Plan, and Automation ROI Analysis.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(product).toContain("StorenTech");
    expect(product).toContain("Orange County");
    expect(product).toContain("California");
    expect(product).toContain("AI Opportunity Map");
    expect(product).toContain("Build Plan");
    expect(product).toContain("Automation ROI Analysis");
  });

  it("still redacts unpublished person names", () => {
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).toMatch(
      /a StorenTech specialist/,
    );
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).not.toContain(
      "Vincent",
    );
  });

  it("uses start at $1,000 only for published Map prices", () => {
    expect(publishedPriceReply()).toMatch(/start at \$1,000/);
    expect(publishedPriceReply()).not.toMatch(/\$2,000/);
    expect(publishedPriceReply()).not.toMatch(/\$3,000/);
    expect(publishedPriceReply()).not.toMatch(/typically costs/i);
    expect(publishedPriceReply()).not.toMatch(/typical fee/i);
    expect(publishedPriceReply()).not.toMatch(/complimentary/i);
    expect(publishedPriceReply()).not.toMatch(/when complex/i);
  });

  it("rewrites leaked range pricing in place instead of flattening the whole answer", () => {
    const rewritten = filterReply(
      "Missed calls are the leak. Maps run $2,000–$3,000 when complex. What is dropping first?",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(rewritten).toMatch(/missed calls/i);
    expect(rewritten).not.toMatch(/\$2,000/);
    expect(rewritten).not.toMatch(/\$3,000/);
    expect(rewritten).not.toMatch(/when complex/i);
  });

  it("does not treat the Map fee as a retainer price", () => {
    const leaked = filterReply(
      "Retainers start at $8,000 a month.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(leaked).toBe(retainerReply());
    expect(leaked).toMatch(/do not publish retainer pricing/i);
    expect(leaked).toMatch(/after the AI Opportunity Map/i);
    expect(leaked.split(/[.!?]/)[0]).not.toMatch(/\$1,?000/);

    const badLead = "Starting at $1,000. We do not publish retainers.";
    expect(looksLikeMapPriceLead(badLead)).toBe(true);
    expect(sanitizeRetainerReply(badLead)).toBe(retainerReply());
    expect(sanitizeRetainerReply(badLead).split(/[.!?]/)[0]).not.toMatch(/\$1,?000/);
  });
});
