import { describe, expect, it } from "vitest";
import {
  BRIDGE_SENTENCE,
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

  it("drops a tool and headcount the visitor has not said", () => {
    const next = stripUnsaidDetails(
      "JobBOSS is a fit for a 20-person shop.",
      "We have 3 plants and a lot of admin paperwork.",
    );
    expect(next).not.toMatch(/JobBOSS/i);
    expect(next).not.toMatch(/20-person|20 person/i);
  });

  it("rewrites an unsaid headcount without a double article", () => {
    const next = stripUnsaidDetails(
      "That is exactly where a lot of time disappears in a 20-person machine shop.",
      "We have 3 plants and a lot of admin paperwork.",
    );
    expect(next).toBe(
      "That is exactly where a lot of time disappears in a machine shop.",
    );
    expect(next).not.toMatch(/\ba a\b/);
    expect(next).not.toMatch(/20-person|a team that size/i);
    expect(
      stripUnsaidDetails("A 20-person shop like yours often feels that first.", "We have 3 plants."),
    ).toBe("A shop like yours often feels that first.");
  });
});
