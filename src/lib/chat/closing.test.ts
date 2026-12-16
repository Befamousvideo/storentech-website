import { describe, expect, it } from "vitest";
import {
  BOOK_A_CALL_MARKDOWN,
  CLOSING_VARIANTS,
  DEFAULT_CLOSING,
  applyRotatedClosing,
  bookACallCount,
  dedupeBookACall,
  hasBookingMarkdown,
  hasDefensiveGuessing,
  hasDisallowedPersonName,
  pickClosing,
  stripCtaAfterQuestion,
  upgradeBareClosing,
} from "@/lib/chat/closing";
import { getStartedReply } from "@/lib/chat/offer-ladder";
import { BOOKING_CTA_HREF } from "@/lib/site";

describe("chat closing", () => {
  it("rotates friendly Book a call markdown variants", () => {
    expect(CLOSING_VARIANTS).toHaveLength(6);
    const seen = new Set<string>();
    for (const seed of ["law", "cre", "hvac", "map", "start", "retail", "dental"]) {
      seen.add(pickClosing(seed));
    }
    expect(seen.size).toBeGreaterThan(1);
    for (const closing of CLOSING_VARIANTS) {
      expect(closing).toContain(BOOK_A_CALL_MARKDOWN);
      expect(closing).not.toContain("Vincent");
      expect(closing).toMatch(/\[Book a call\]\(/);
      expect(closing).not.toMatch(/\bfree\b/i);
      expect(closing).not.toMatch(/BOOK A CALL/);
      expect(closing).not.toMatch(/\?\s/);
      expect(hasDisallowedPersonName(closing)).toBe(false);
    }
    expect(DEFAULT_CLOSING).toContain(BOOKING_CTA_HREF);
  });

  it("rotates closings by session and turn rather than always using If it helps", () => {
    const picks = [1, 2, 3, 4, 5, 6].map((turn) => pickClosing(`session-a:${turn}`));
    expect(new Set(picks).size).toBeGreaterThan(1);
  });

  it("does not reuse the same closing twice in one conversation", () => {
    const first = pickClosing("session-a:1");
    const second = pickClosing("session-a:2", [first]);
    const third = pickClosing("session-a:3", [first, second]);
    expect(second).not.toBe(first);
    expect(third).not.toBe(first);
    expect(third).not.toBe(second);
  });

  it("upgrades a bare Book a call sentence, and leaves discovery questions alone", () => {
    expect(upgradeBareClosing("Missed calls leak revenue. Book a call.")).toMatch(
      /Missed calls leak revenue\..*\[Book a call\]\(/,
    );
    expect(upgradeBareClosing("Missed calls leak revenue. Book a call.")).not.toMatch(
      /Book a call\.\s*$/,
    );
    expect(hasBookingMarkdown(upgradeBareClosing("Book a call."))).toBe(true);
    expect(
      upgradeBareClosing("Manufacturing is a good fit for this. About how many people or plants do you run?"),
    ).toMatch(/\?\s*$/);
    expect(
      upgradeBareClosing(
        "Manufacturing is a good fit for this. About how many people or plants do you run? Book a call.",
      ),
    ).toBe(
      "Manufacturing is a good fit for this. About how many people or plants do you run?",
    );
  });

  it("strips a linked Book a call close after a question even when the URL has dots (#5, #43)", () => {
    const linked = `We have three plants, so admin paperwork is a common drag. Where does that paperwork pile up most? If it helps, you can ${BOOK_A_CALL_MARKDOWN} and we'll look at your business together.`;
    expect(stripCtaAfterQuestion(linked)).toBe(
      "We have three plants, so admin paperwork is a common drag. Where does that paperwork pile up most?",
    );
    expect(stripCtaAfterQuestion(linked)).not.toMatch(/Book a call/i);

    const bothHalves = `Happy to help a dental office. How many locations and front-desk staff? Book a call so Vincent can learn about your business. Next is an AI Opportunity Map. Then we build the automations that pay back first, scoped from the Map. ${DEFAULT_CLOSING}`;
    const stripped = stripCtaAfterQuestion(bothHalves);
    expect(stripped).toMatch(/How many locations and front-desk staff\?/);
    expect(stripped).not.toMatch(/If it helps/i);
    expect(stripped).not.toMatch(/Book a call/i);
  });

  it("never keeps two Book a call phrases in one reply", () => {
    const doubled = `Book a call so Vincent can learn about your business. Next is an AI Opportunity Map. ${DEFAULT_CLOSING}`;
    const one = dedupeBookACall(doubled);
    expect(bookACallCount(one)).toBe(1);
    expect(
      applyRotatedClosing(doubled, "how-it-works:1", [], "How does it work?"),
    ).toMatch(/so Vincent can learn/);
    const started = applyRotatedClosing(
      getStartedReply(),
      "how-it-works:1",
      [],
      "How does it work?",
    );
    expect(started).toBe(getStartedReply());
    expect(bookACallCount(started)).toBe(1);
    expect(started).not.toMatch(/If it helps, you can/i);
    expect(started).not.toMatch(/If you want to go deeper/i);
    expect(
      bookACallCount(applyRotatedClosing(doubled, "how-it-works:1", [], "How does it work?")),
    ).toBe(1);
    expect(
      applyRotatedClosing(
        "CBI can screen deals. Book a call so Vincent can learn about your business. Next is an AI Opportunity Map.",
        "deals",
        [],
        "Can you analyze deals and acquisitions?",
      ),
    ).not.toMatch(/so Vincent can learn|Next is an AI Opportunity Map/i);
  });

  it("allows Vincent in the closing and get-started, but not elsewhere", () => {
    expect(
      hasDisallowedPersonName(
        "Book a call so Vincent can learn about your business. Next is an AI Opportunity Map.",
      ),
    ).toBe(false);
    expect(hasDisallowedPersonName(`Leaks first. ${DEFAULT_CLOSING}`)).toBe(false);
    expect(hasDisallowedPersonName("Ask Vincent for a callback.")).toBe(true);
    expect(hasDisallowedPersonName("Talk it through with Sarah.")).toBe(true);
    expect(
      hasDisallowedPersonName("Thanks, your callback request is in. Vincent will follow up with you."),
    ).toBe(false);
  });

  it("replaces an unapproved Book a call close with a rotating variant", () => {
    const next = applyRotatedClosing(
      "Fair to ask. We map where time leaks. Book a call if you want to test it on your setup.",
      "scam-bots",
    );
    expect(next).not.toMatch(/test it on your setup/i);
    expect(CLOSING_VARIANTS.some((variant) => next.includes(variant))).toBe(true);
    expect(bookACallCount(next)).toBe(1);
  });

  it("detects defensive guessing phrases", () => {
    expect(hasDefensiveGuessing("We rank leaks instead of guessing.")).toBe(true);
    expect(hasDefensiveGuessing("We rank leaks for your shop.")).toBe(false);
  });
});
