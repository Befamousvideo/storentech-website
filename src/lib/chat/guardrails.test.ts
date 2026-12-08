import { describe, expect, it } from "vitest";
import {
  CHAT_HANDOFF_LINE,
  CHAT_MAX_SENTENCES,
  countParagraphs,
  countSentences,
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
    expect(filterReply(raw, CHAT_KNOWLEDGE_BASE)).toBe(CHAT_HANDOFF_LINE);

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
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).not.toContain(
      "Vincent",
    );
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).toContain(
      CHAT_INTERVIEW_CTA,
    );
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).toContain(
      CHAT_BOOK_CTA,
    );
  });

  it("blocks Sarah and other person names and points to the buttons", () => {
    const leaked = filterReply(
      "There is no published generic timeline. We can talk through timing with Sarah.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(leaked).not.toMatch(/\bSarah\b/i);
    expect(leaked).not.toMatch(/\bVincent\b/i);
    expect(leaked).not.toMatch(/\bMary\b/i);
    expect(leaked).not.toMatch(/,\s*Operator\b/);
    expect(leaked).toContain(CHAT_INTERVIEW_CTA);
    expect(leaked).toContain(CHAT_BOOK_CTA);

    const titled = filterReply("Call Sarah, Operator for a callback.", CHAT_KNOWLEDGE_BASE);
    expect(titled).not.toMatch(/\bSarah\b/i);
    expect(titled).toContain(CHAT_INTERVIEW_CTA);
    expect(titled).toContain(CHAT_BOOK_CTA);
  });

  it("repairs a reply cut off after or with a complete CTA line", () => {
    const services =
      "StorenTech AI helps small and mid-size service businesses automate the work that leaks time or revenue: missed calls, slow follow-up, booking, and admin grind. The usual first step is a paid AI Opportunity Map so we rank what to build first. After that, builds can include voice agents, website chat, CRM and follow-up automation, and private or local AI when privacy matters.";
    const cut = `${services} Use "${CHAT_INTERVIEW_CTA}" or`;
    const fixed = filterReply(cut, CHAT_KNOWLEDGE_BASE);
    expect(fixed).toBe(`${services} ${CHAT_HANDOFF_LINE}`);
    expect(fixed.endsWith(CHAT_HANDOFF_LINE)).toBe(true);
    expect(countSentences(fixed)).toBeLessThanOrEqual(CHAT_MAX_SENTENCES);
    expect(fixed).not.toMatch(/ or$/);
    expect(fixed).not.toMatch(/"Book a$/);
  });

  it("repairs a reply cut off at Book a with a complete CTA line", () => {
    const services =
      "StorenTech AI helps small and mid-size service businesses automate the work that leaks time or revenue: missed calls, slow follow-up, booking, and admin grind. The usual first step is a paid AI Opportunity Map so we rank what to build first. After that, builds can include voice agents, website chat, CRM and follow-up automation, and private or local AI when privacy matters.";
    const cut = `${services} Use "${CHAT_INTERVIEW_CTA}" or "Book a`;
    const fixed = filterReply(cut, CHAT_KNOWLEDGE_BASE);
    expect(fixed).toBe(`${services} ${CHAT_HANDOFF_LINE}`);
    expect(fixed.endsWith(CHAT_HANDOFF_LINE)).toBe(true);
    expect(countSentences(fixed)).toBeLessThanOrEqual(CHAT_MAX_SENTENCES);
    expect(fixed).not.toMatch(/ or$/);
    expect(fixed).not.toMatch(/"Book a$/);
    expect(fixed).toContain(`${CHAT_BOOK_CTA}.`);
  });

  it("clips replies to 4 sentences in one paragraph", () => {
    const ramble = [
      "Missed calls are a common leak.",
      "Follow-up can stall next.",
      "The AI Opportunity Map ranks that.",
      "",
      "A fourth sentence is still allowed.",
      "A fifth sentence must be dropped.",
      "A sixth sentence is also dropped.",
    ].join("\n");
    const clipped = filterReply(ramble, CHAT_KNOWLEDGE_BASE);
    expect(countParagraphs(clipped)).toBe(1);
    expect(countSentences(clipped)).toBeLessThanOrEqual(CHAT_MAX_SENTENCES);
    expect(clipped).toMatch(/Missed calls/i);
    expect(clipped).not.toMatch(/fifth sentence/i);
    expect(clipped).not.toMatch(/sixth sentence/i);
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
