import { describe, expect, it } from "vitest";
import {
  CHAT_KNOWLEDGE_BASE,
  CHAT_KNOWLEDGE_COMPACT,
  CHAT_KNOWLEDGE_VERSION,
} from "@/lib/chat/knowledge-base";
import { CHAT_INSTRUCTIONS, buildChatInstructions } from "@/lib/chat/prompt";
import { GET_STARTED_LINE_1 } from "@/lib/chat/offer-ladder";
import { faqKnowledgeEntries } from "@/lib/faq-helper/knowledge";
import { site } from "@/lib/site";

describe("ported chatbot knowledge", () => {
  it("is versioned and includes reviewed site prices only", () => {
    expect(CHAT_KNOWLEDGE_VERSION).toMatch(/preview/);
    expect(CHAT_KNOWLEDGE_BASE).toContain(`start at ${site.prices.analysisTypical}`);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/Typical fee/);
    expect(CHAT_KNOWLEDGE_BASE).toContain("do not publish retainer pricing");
    expect(CHAT_KNOWLEDGE_BASE).not.toContain("$2,000");
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\$2,000/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\$3,000/);
    expect(CHAT_KNOWLEDGE_BASE).toContain("AI Opportunity Map");
    expect(CHAT_KNOWLEDGE_BASE).toContain("automation return-on-investment analysis");
    expect(CHAT_KNOWLEDGE_BASE).not.toContain("Automation ROI Analysis");
    expect(CHAT_KNOWLEDGE_BASE).toContain("An AI Opportunity Map is a comprehensive deep-dive report");
    expect(CHAT_KNOWLEDGE_BASE).toContain("Each Map includes an automation return-on-investment analysis");
    expect(CHAT_KNOWLEDGE_BASE).toContain("AI Opportunity Maps start at $1,000.");
    expect(CHAT_KNOWLEDGE_BASE).toContain("usually exceeds 40 pages");
    expect(CHAT_KNOWLEDGE_BASE).toContain("major cash and time savings");
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/also called/i);
    expect(CHAT_KNOWLEDGE_BASE).toContain("Typical first builds go live in a few weeks after the Map");
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/I will not guess/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bOpp\b/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bROIA\b/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\$500/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\$99/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\$1,500/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bHIPAA\b/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/pci[-\s]?dss/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bSarah\b/i);
    expect(CHAT_KNOWLEDGE_BASE).toContain(GET_STARTED_LINE_1);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bVince\b/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bMary\b/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/,\s*Operator\b/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bconsult(?:ation)?s?\b/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\b15[- ]minute\b/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\b1[- ]hour\b/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/free 15[- ]minute/i);
    expect(CHAT_KNOWLEDGE_BASE).toContain("Automation builds are paid too");
    expect(CHAT_KNOWLEDGE_BASE).toContain("small businesses of all kinds");
    expect(CHAT_KNOWLEDGE_BASE).toContain("Continuous Business Intelligence");
    expect(CHAT_KNOWLEDGE_BASE).toContain("helps commercial real estate firms");
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/works with commercial real estate/i);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\/restaurants/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\/contractors/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\/law\b/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\/for\//);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/Never say complimentary, free, or typical fee/);
  });

  it("never states a DGX Spark inventory count", () => {
    expect(CHAT_KNOWLEDGE_BASE).toMatch(/Never mention DGX/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/\bDGX Spark\b/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(
      /\b(?:\d+|one|two|three|four|five)\s+DGX Sparks?\b/i,
    );
  });

  it("keeps a smaller static compact prompt for the live model", () => {
    expect(CHAT_KNOWLEDGE_COMPACT.length).toBeLessThan(CHAT_KNOWLEDGE_BASE.length);
    expect(CHAT_INSTRUCTIONS.length).toBeLessThan(
      buildChatInstructions(CHAT_KNOWLEDGE_BASE).length,
    );
    expect(CHAT_KNOWLEDGE_COMPACT).toContain("Continuous Business Intelligence");
    expect(CHAT_KNOWLEDGE_COMPACT).toContain("helps commercial real estate firms");
    expect(CHAT_KNOWLEDGE_COMPACT).not.toMatch(/works with commercial real estate/i);
    expect(CHAT_KNOWLEDGE_BASE).toContain("What to learn before recommending a build");
    expect(CHAT_KNOWLEDGE_BASE).toContain("Discovery questions by industry");
    expect(CHAT_KNOWLEDGE_COMPACT).toContain("Discovery questions by industry");
    expect(CHAT_KNOWLEDGE_COMPACT).toContain(GET_STARTED_LINE_1);
    expect(CHAT_KNOWLEDGE_COMPACT).not.toMatch(/\bconsult(?:ation)?s?\b/i);
    expect(CHAT_KNOWLEDGE_COMPACT).not.toMatch(/\bfree\b/i);
    expect(CHAT_INSTRUCTIONS).toBe(buildChatInstructions(CHAT_KNOWLEDGE_COMPACT));
  });

  it("covers the scripted FAQ allowlist topics", () => {
    const blob = CHAT_KNOWLEDGE_BASE.toLowerCase();
    for (const entry of faqKnowledgeEntries) {
      expect(blob.length).toBeGreaterThan(40);
      if (entry.id === "super-intelligence") {
        expect(blob).toContain("super intelligence");
      }
      if (entry.id === "map-price") {
        expect(blob).toContain("1,000");
      }
    }
  });
});
