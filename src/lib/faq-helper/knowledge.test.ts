import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FAQ_HELPER_KNOWLEDGE_VERSION,
  faqKnowledgeEntries,
} from "@/lib/faq-helper/knowledge";
import { site } from "@/lib/site";
import { siteFaqs } from "@/lib/site-faqs";

const PII = [
  "tel:",
  "mailto:",
  "@storentech",
  "714-613",
  "714-794",
  "buy.stripe.com",
  "stripe.com",
  "@gmail",
  "@yahoo",
];

describe("FAQ helper knowledge allowlist", () => {
  it("stays small, versioned, and source-traced", () => {
    expect(FAQ_HELPER_KNOWLEDGE_VERSION).toBe("2026-12-08.preview.4");
    expect(faqKnowledgeEntries.length).toBeGreaterThanOrEqual(6);
    expect(faqKnowledgeEntries.length).toBeLessThanOrEqual(16);

    for (const entry of faqKnowledgeEntries) {
      expect(entry.version).toBe(FAQ_HELPER_KNOWLEDGE_VERSION);
      expect(entry.sources.length).toBeGreaterThan(0);
      expect(entry.answer.length).toBeGreaterThan(40);
      for (const source of entry.sources) {
        const text = readFileSync(join(process.cwd(), source.path), "utf8");
        expect(text.length).toBeGreaterThan(20);
      }
    }
  });

  it("keeps the homepage Super Intelligence answer verbatim", () => {
    const entry = faqKnowledgeEntries.find((item) => item.id === "super-intelligence");
    expect(entry?.question).toBe(siteFaqs[0].question);
    expect(entry?.answer).toBe(siteFaqs[0].answer);
  });

  it("quotes only published Opportunity Map fees, not retainer amounts", () => {
    const price = faqKnowledgeEntries.find((item) => item.id === "map-price");
    expect(price?.answer).toContain(site.prices.analysisTypical);
    expect(price?.answer).not.toContain(site.prices.analysisComplex);
    expect(price?.answer).not.toMatch(/complimentary/i);
    expect(price?.answer).not.toMatch(/\$2,000/);

    const retainers = faqKnowledgeEntries.find((item) => item.id === "retainers");
    expect(retainers?.answer).toContain("do not publish retainer pricing");
    expect(retainers?.answer).toContain("after the AI Opportunity Map");
    expect(retainers?.answer).not.toMatch(/\$\d/);

    const consult = faqKnowledgeEntries.find((item) => item.id === "consult-offer");
    expect(consult?.answer).toContain("Book a call to talk through your business.");
    expect(consult?.answer).toContain(site.prices.analysisTypical);
    expect(consult?.answer).toContain("AI Opportunity Maps start at $1,000.");
    expect(consult?.answer).not.toMatch(/\bconsult(?:ation)?s?\b/i);
    expect(consult?.answer).not.toMatch(/\bfree\b/i);
    expect(consult?.answer).not.toMatch(/\b15[- ]minute\b/i);
    expect(consult?.answer).not.toMatch(/\b1[- ]hour\b/i);

    const mapFree = faqKnowledgeEntries.find((item) => item.id === "map-free");
    expect(mapFree?.answer).toMatch(/^The AI Opportunity Map is paid\./);
    expect(mapFree?.answer).toContain("AI Opportunity Maps start at $1,000.");
    expect(mapFree?.answer).not.toMatch(/is paid and starts at/i);
    expect(mapFree?.answer).not.toMatch(/\bmaps? (?:is|are) free\b/i);

    const build = faqKnowledgeEntries.find((item) => item.id === "build-paid");
    expect(build?.answer).toMatch(/Automation builds are paid/i);
    expect(build?.answer).toMatch(/scoped after the AI Opportunity Map/i);
    expect(build?.answer).toContain("AI Opportunity Maps start at $1,000.");
    expect(build?.answer.split("AI Opportunity Maps start at $1,000.").join("")).not.toMatch(/\$\d/);
  });

  it("does not ship scrapeable contact, pay, or secret material", () => {
    const blob = faqKnowledgeEntries
      .map((entry) => `${entry.question}\n${entry.answer}`)
      .join("\n");

    for (const snippet of PII) {
      expect(blob, snippet).not.toContain(snippet);
    }
    expect(blob).not.toMatch(/appointment booked/i);
    expect(blob).not.toMatch(/pci[-\s]?dss/i);
    expect(blob).not.toMatch(/\bhipaa\b/i);
  });
});
