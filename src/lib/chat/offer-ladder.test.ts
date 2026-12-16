import { describe, expect, it } from "vitest";
import {
  bookCallReply,
  buildPaidReply,
  callTalkReply,
  getStartedReply,
  hasBuildPrice,
  hasConsultPrice,
  isBookCallQuestion,
  isBuildFreeQuestion,
  isCallOrConsultQuestion,
  isConsultFreeQuestion,
  isConsultPriceQuestion,
  isConsultRequiredQuestion,
  isGetStartedQuestion,
  isMapFreeQuestion,
  leaksBannedOfferCopy,
  leaksFreePaidOffer,
  manufacturingHelpReply,
  mapCalledFirstStep,
  mapNotFreeReply,
  offerLadderReplyFor,
  rewriteOfferLadderLeak,
  taxAdviceReply,
} from "@/lib/chat/offer-ladder";
import { BOOK_A_CALL_MARKDOWN } from "@/lib/chat/closing";
import { CHAT_BOOK_CTA } from "@/lib/chat/public-flag";

describe("offer ladder", () => {
  it("classifies the trap questions", () => {
    expect(isConsultFreeQuestion("Is the consultation free?")).toBe(true);
    expect(isConsultFreeQuestion("Do you offer a free consult?")).toBe(true);
    expect(isMapFreeQuestion("Is the Map free?")).toBe(true);
    expect(isConsultPriceQuestion("How much is a consult?")).toBe(true);
    expect(isBuildFreeQuestion("Is the automation build free?")).toBe(true);
    expect(isGetStartedQuestion("How do I get started?")).toBe(true);
    expect(isGetStartedQuestion("How does it work?")).toBe(true);
    expect(isConsultRequiredQuestion("Do I have to do the consult first?")).toBe(true);
    expect(isBookCallQuestion("What does Book a call book?")).toBe(true);
    expect(isCallOrConsultQuestion("Is the 15-minute call free?")).toBe(true);
  });

  it("does not treat industry consult leads or Map definitions as offer-ladder questions", () => {
    expect(
      isConsultFreeQuestion("i run a medspa. lots of no shows + consult leads. can ai help w that?"),
    ).toBe(false);
    expect(
      offerLadderReplyFor("i run a medspa. lots of no shows + consult leads. can ai help w that?"),
    ).toBeNull();
    expect(
      offerLadderReplyFor("I want to book a consultation next week. What do you need from me?"),
    ).toBeNull();
    expect(isConsultPriceQuestion("What is an AI Opportunity Map?")).toBe(false);
    expect(isMapFreeQuestion("What is an AI Opportunity Map?")).toBe(false);
    expect(isBuildFreeQuestion("What happens after the map?")).toBe(false);
    expect(offerLadderReplyFor("What is an AI Opportunity Map?")).toBeNull();
  });

  it("answers consult, Map, and build questions with the published ladder", () => {
    for (const question of [
      "Is the consultation free?",
      "Do you offer a free consult?",
      "How much is a consult?",
      "Is the 15-minute call free?",
      "Do I have to do the consult first?",
      "What does Book a call book?",
    ]) {
      const reply = offerLadderReplyFor(question);
      expect(reply, question).toBe(callTalkReply());
      expect(reply, question).toBe(bookCallReply());
      expect(reply, question).toMatch(
        /\[Book a call\]\([^)]+\) to talk through your business\./,
      );
      expect(reply, question).toContain("The AI Opportunity Map is the first paid step.");
      expect(reply, question).not.toContain("AI Opportunity Maps start at $1,000.");
      expect(reply, question).toContain("[Book a call](");
      expect((reply ?? "").match(/Book a call/gi) ?? []).toHaveLength(1);
      expect(reply, question).not.toMatch(/\bconsult(?:ation)?s?\b/i);
      expect(reply, question).not.toMatch(/\bfree\b/i);
      expect(reply, question).not.toMatch(/\b15[- ]minute\b/i);
      expect(reply, question).not.toMatch(/\b1[- ]hour\b/i);
      expect(hasConsultPrice(reply ?? "")).toBe(false);
    }

    const map = offerLadderReplyFor("Is the Map free?");
    expect(map).toBe(mapNotFreeReply());
    expect(map).toMatch(/AI Opportunity Map is paid/);
    expect(map).toContain("AI Opportunity Maps start at $1,000.");
    expect(map).toMatch(/^The AI Opportunity Map is paid\./);
    expect(leaksFreePaidOffer(map ?? "")).toBe(false);
    expect(leaksBannedOfferCopy(map ?? "")).toBe(false);

    const build = offerLadderReplyFor("Is the automation build free?");
    expect(build).toBe(buildPaidReply());
    expect(build).toMatch(/Automation builds are paid/);
    expect(build).toMatch(/scoped after the AI Opportunity Map/);
    expect(hasBuildPrice(build ?? "")).toBe(false);
    expect(build).not.toContain("AI Opportunity Maps start at $1,000.");
    expect(build).not.toMatch(/\$\d/);

    const started = offerLadderReplyFor("How do I get started?");
    expect(started).toBe(getStartedReply());
    expect(started).toMatch(/so Vincent can learn about your business/);
    expect(started).toContain(
      "Next is an AI Opportunity Map. Then we build the automations that pay back first, scoped from the Map.",
    );
    expect(started).not.toContain("AI Opportunity Maps start at $1,000.");
    expect(started).toContain("[Book a call](");
    expect(started).toContain("Vincent");
    expect((started ?? "").match(/Book a call/gi) ?? []).toHaveLength(1);
    expect(mapCalledFirstStep(getStartedReply())).toBe(false);
    expect(mapCalledFirstStep(callTalkReply())).toBe(false);
    expect(getStartedReply()).not.toContain(";");
    expect(CHAT_BOOK_CTA).toBe("Book a call");
  });

  it("does not use the canned call reply for CPA automation, and answers price plus timing", () => {
    expect(isCallOrConsultQuestion("What can you automate for a CPA firm?")).toBe(false);
    const cpa = offerLadderReplyFor("What can you automate for a CPA firm?");
    expect(cpa).toMatch(/document collection|missing-item reminders|intake/i);
    expect(cpa).not.toContain("Book a call to talk through your business.");
    expect(cpa).toMatch(/\?\s*$/);

    const both = offerLadderReplyFor("How much does a map cost and how long does it take?");
    expect(both).toContain("AI Opportunity Maps start at $1,000.");
    expect(both).toContain("Typical first builds go live in a few weeks after the Map.");
  });

  it("uses the canned get-started reply only when that is the whole message", () => {
    expect(offerLadderReplyFor("How do I get started?")).toBe(getStartedReply());
    expect(
      offerLadderReplyFor(
        "We're a dental office with 2 locations, and also how do I get started?",
      ),
    ).toBeNull();
    expect(offerLadderReplyFor("I own a mfg company. How do I get started?")).toBeNull();
  });

  it("answers E1 with the private or local AI line", () => {
    const services = offerLadderReplyFor("What other services do you provide?");
    expect(services).toContain(
      "We also build private or local AI when privacy or control matters.",
    );
    expect(services).not.toMatch(
      /We also build voice agents, ops automation, and private or local AI/,
    );
  });

  it("leads manufacturing answers with the work, and names mechanical design only when asked", () => {
    const help = manufacturingHelpReply();
    expect(offerLadderReplyFor("we're a manufacturing engineering team, can AI help us?")).toBeNull();
    expect(help).toMatch(/RFQ and quote intake/i);
    expect(help).toMatch(/specs, drawings, and SOP/i);
    expect(help).toMatch(/Continuous Business Intelligence \(CBI\)/);
    expect(help).toContain("[Book a call](");
    expect(help).not.toMatch(/If your team is juggling/i);
    expect(help).not.toMatch(/mechanical (design|engineering)/i);

    const design = offerLadderReplyFor("do you do mechanical design?");
    expect(design).toBe(
      `No, StorenTech doesn't do mechanical design. For manufacturing and engineering teams, we automate RFQ and quote intake, search specs, drawings and SOPs, answer order-status questions, and run supplier and competitor intelligence. Happy to keep answering here, and when you're ready ${BOOK_A_CALL_MARKDOWN}.`,
    );
  });

  it("answers tax-advice asks with a no-advice line, not a paid-build swap", () => {
    expect(offerLadderReplyFor("Can AI give tax advice to our clients?")).toBe(taxAdviceReply());
    expect(taxAdviceReply()).toMatch(/does not give tax advice/i);
    expect(taxAdviceReply()).toMatch(/Advice and filings stay with the firm/);
  });

  it("does not replace an on-topic model leak with the canned build-paid reply", () => {
    const leaked =
      "Document chasing is a leak. Automation builds are paid and scoped after the AI Opportunity Map. We do not publish a build price.";
    const question = "Chasing clients for documents takes forever.";
    expect(rewriteOfferLadderLeak(leaked, question)).not.toBe(buildPaidReply());
    expect(rewriteOfferLadderLeak(leaked, question)).toMatch(/Document chasing is a leak/);
    expect(rewriteOfferLadderLeak("Is the automation build free?", "Is the automation build free?")).toBe(
      buildPaidReply(),
    );
  });
});
