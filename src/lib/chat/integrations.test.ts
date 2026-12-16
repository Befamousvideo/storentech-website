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

  it("drops a tool and headcount the visitor has not said", () => {
    const next = stripUnsaidDetails(
      "JobBOSS is a fit for a 20-person shop.",
      "We have 3 plants and a lot of admin paperwork.",
    );
    expect(next).not.toMatch(/JobBOSS/i);
    expect(next).not.toMatch(/20-person|20 person/i);
  });
});
