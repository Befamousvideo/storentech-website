import { describe, expect, it } from "vitest";
import {
  BRIDGE_SENTENCE,
  hasDoubledWord,
  isNamedToolQuestion,
  isShopifyWorkWithQuestion,
  rewriteNamedToolPromises,
  stripUnsaidDetails,
} from "@/lib/chat/integrations";

describe("named-tool post-filter", () => {
  it("does not treat work-with as a connect question", () => {
    expect(isNamedToolQuestion("Do you work with Shopify stores?")).toBe(false);
    expect(isShopifyWorkWithQuestion("Do you work with Shopify stores?")).toBe(true);
    expect(isNamedToolQuestion("Do you integrate with ServiceTitan?")).toBe(true);
  });

  it("swaps connect-promise wording near a tool name for the bridge sentence", () => {
    const rewritten = rewriteNamedToolPromises(
      "Clio connects well and we go straight into ServiceTitan, pulling data from JobBOSS.",
    );
    expect(rewritten).toBe(BRIDGE_SENTENCE);
    expect(rewritten).not.toMatch(/straight into|connects well|pulling data from/i);
  });

  it("swaps straight-into promises even when no named tool follows", () => {
    const leaks = [
      "We pull the details straight into your system.",
      "The assistant logs them straight into your basic CRM.",
      "It logs straight into your practice management.",
      "Intake forms that feed straight into your scheduling system.",
    ];
    for (const leak of leaks) {
      const rewritten = rewriteNamedToolPromises(leak);
      expect(rewritten, leak).toBe(BRIDGE_SENTENCE);
      expect(rewritten, leak).not.toMatch(/straight into|directly into/i);
    }
    expect(
      rewriteNamedToolPromises(
        "If you are still at the idea stage, I would not jump straight into automation.",
      ),
    ).toMatch(/jump straight into automation/i);
  });

  it("swaps ticket-in-tool and into-tool promises for any named tool", () => {
    const leaks = [
      "The assistant creates the ticket in ServiceTitan.",
      "It files a ticket in Clio after hours.",
      "Quotes go into JobBOSS from email.",
    ];
    for (const leak of leaks) {
      const rewritten = rewriteNamedToolPromises(leak);
      expect(rewritten, leak).toBe(BRIDGE_SENTENCE);
      expect(rewritten, leak).not.toMatch(/ServiceTitan|Clio|JobBOSS/i);
    }
  });

  it("drops a whole sentence with an unsaid tool or headcount rather than swapping a word", () => {
    const next = stripUnsaidDetails(
      "JobBOSS is a fit for a 20-person shop. Paperwork like that is a common leak.",
      "We have 3 plants and a lot of admin paperwork.",
    );
    expect(next).toMatch(/Paperwork like that is a common leak/i);
    expect(next).not.toMatch(/JobBOSS/i);
    expect(next).not.toMatch(/20-person|20 person|a team that size/i);
    expect(hasDoubledWord(next)).toBe(false);
  });

  it("never emits the garbled size phrases or doubled words", () => {
    const forbidden = [
      "in a a team that size machine shop",
      "for a a team that size shop",
      "on your your current tools site",
    ];
    const next = stripUnsaidDetails(
      "That is exactly where a lot of time disappears in a 20-person machine shop. We log that on your ServiceTitan site.",
      "We have 3 plants.",
    );
    for (const phrase of forbidden) {
      expect(next.toLowerCase()).not.toContain(phrase);
    }
    expect(hasDoubledWord(next)).toBe(false);
    expect(next).not.toMatch(/\ba a\b|\byour your\b/i);
    expect(next).toMatch(/real leak/i);
    expect(next.length).toBeGreaterThan(40);
  });

  it("leaves a substantive answer when every sentence had unsaid details", () => {
    const next = stripUnsaidDetails(
      "JobBOSS is a fit for a 20-person shop.",
      "Quotes take forever.",
    );
    expect(next.trim().length).toBeGreaterThan(20);
    expect(next).toMatch(/Opportunity Map/i);
    expect(next).not.toMatch(/JobBOSS/i);
    expect(next).not.toMatch(/20-person/i);
  });
});
