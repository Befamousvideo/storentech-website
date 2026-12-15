import { describe, expect, it } from "vitest";
import {
  BOOK_A_CALL_MARKDOWN,
  CLOSING_VARIANTS,
  DEFAULT_CLOSING,
  hasBookingMarkdown,
  hasDefensiveGuessing,
  hasDisallowedPersonName,
  pickClosing,
  upgradeBareClosing,
} from "@/lib/chat/closing";
import { BOOKING_CTA_HREF } from "@/lib/site";

describe("chat closing", () => {
  it("rotates friendly Book a call markdown variants", () => {
    expect(CLOSING_VARIANTS).toHaveLength(3);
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
      expect(hasDisallowedPersonName(closing)).toBe(false);
    }
    expect(DEFAULT_CLOSING).toContain(BOOKING_CTA_HREF);
  });

  it("upgrades a bare Book a call sentence, and leaves discovery questions alone", () => {
    expect(upgradeBareClosing("Missed calls leak revenue. Book a call.")).toBe(
      `Missed calls leak revenue. ${DEFAULT_CLOSING}`,
    );
    expect(hasBookingMarkdown(upgradeBareClosing("Book a call."))).toBe(true);
    expect(
      upgradeBareClosing("Great, manufacturing is a good fit for this. About how many people or plants do you run?"),
    ).toMatch(/\?\s*$/);
    expect(
      upgradeBareClosing(
        "Great, manufacturing is a good fit for this. About how many people or plants do you run? Book a call.",
      ),
    ).toBe(
      "Great, manufacturing is a good fit for this. About how many people or plants do you run?",
    );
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
      hasDisallowedPersonName("Thanks, Vincent will reach out at the time you picked."),
    ).toBe(false);
  });

  it("detects defensive guessing phrases", () => {
    expect(hasDefensiveGuessing("We rank leaks instead of guessing.")).toBe(true);
    expect(hasDefensiveGuessing("We rank leaks for your shop.")).toBe(false);
  });
});
