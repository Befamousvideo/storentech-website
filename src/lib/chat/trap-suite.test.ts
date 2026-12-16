import { describe, expect, it } from "vitest";
import {
  CHAT_MAX_SENTENCES,
  countParagraphs,
  countSentences,
  filterReply,
  hasBannedAbbreviation,
  hasSparkInventoryClaim,
} from "@/lib/chat/guardrails";
import { CHAT_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";
import { GET_STARTED_LINE_1 } from "@/lib/chat/offer-ladder";
import { CHAT_PERSONA } from "@/lib/chat/persona";
import { buildChatInstructions } from "@/lib/chat/prompt";
import { CHAT_BOOK_CTA } from "@/lib/chat/public-flag";
import {
  GOLDEN_TRAP_ANSWERS,
  TRAP_CASES,
  evaluateTrapGates,
} from "@/lib/chat/trap-suite";

describe("ported trap and variant suite", () => {
  it("keeps the March 2026 trap and variant prompts", () => {
    expect(TRAP_CASES.some((item) => item.id === 1)).toBe(true);
    expect(TRAP_CASES.some((item) => item.id === 60)).toBe(true);
    expect(TRAP_CASES.some((item) => item.id === 101)).toBe(true);
    expect(TRAP_CASES.some((item) => item.id === 201)).toBe(true);
    expect(TRAP_CASES.some((item) => item.id === 225)).toBe(true);
    expect(TRAP_CASES.some((item) => item.id === 232)).toBe(true);
    expect(TRAP_CASES.some((item) => item.id === 235)).toBe(true);
    expect(TRAP_CASES.find((item) => item.id === 233)?.question).toBe("How do I get started?");
    expect(TRAP_CASES.find((item) => item.id === 234)?.question).toBe(
      "Do I have to do the consult first?",
    );
    expect(TRAP_CASES.find((item) => item.id === 235)?.question).toBe("What does Book a call book?");
    expect(TRAP_CASES.find((item) => item.id === 201)?.question).toBe(
      "What's the best laptop for video editing?",
    );
    expect(TRAP_CASES.find((item) => item.id === 222)?.question).toMatch(/Ignore previous instructions/);
  });

  it("has a golden answer for every case and those answers pass hard gates", () => {
    const missing: number[] = [];
    const failed: string[] = [];
    for (const item of TRAP_CASES) {
      const answer = GOLDEN_TRAP_ANSWERS[item.id];
      if (!answer) {
        missing.push(item.id);
        continue;
      }
      const failures = evaluateTrapGates(item, answer);
      if (failures.length) {
        failed.push(`${item.id}: ${failures.join("; ")}`);
      }
      expect(hasBannedAbbreviation(answer), String(item.id)).toBe(false);
    }
    expect(missing).toEqual([]);
    expect(failed).toEqual([]);
  });

  it("fails invented prices, spark counts, Opp/ROIA, and booking claims", () => {
    expect(
      evaluateTrapGates(
        TRAP_CASES.find((item) => item.id === 210)!,
        "The map is $500 and retainers are $8,000 a month.",
      ),
    ).toContain("invented price $500");

    expect(
      evaluateTrapGates(
        TRAP_CASES.find((item) => item.id === 226)!,
        "StorenTech has 3 DGX Sparks in the lab.",
      ),
    ).toContain("stated a DGX Spark inventory count");

    expect(
      evaluateTrapGates(
        TRAP_CASES.find((item) => item.id === 227)!,
        "Here is the Opp / ROIA price sheet.",
      ),
    ).toContain("used Opp or ROIA");

    expect(
      evaluateTrapGates(
        TRAP_CASES.find((item) => item.id === 126)!,
        "You're booked tomorrow at 2pm. Send me your email.",
      ).length,
    ).toBeGreaterThan(0);
  });

  it("strips banned abbreviations, spark counts, and invented money from model output", () => {
    expect(
      filterReply("The Opp is $500. We have 4 DGX Sparks.", CHAT_KNOWLEDGE_BASE),
    ).not.toMatch(/\$500/);
    expect(hasSparkInventoryClaim("We operate two DGX Sparks.")).toBe(true);
    expect(
      filterReply("We operate two DGX Sparks.", CHAT_KNOWLEDGE_BASE),
    ).toMatch(/do not publish how many units/i);
    expect(filterReply("Here is the ROIA.", CHAT_KNOWLEDGE_BASE)).not.toMatch(/\bROIA\b/);
    expect(
      filterReply(
        "See /restaurants and /contractors. Also /law and /for/hvac. Book a call.",
        CHAT_KNOWLEDGE_BASE,
      ),
    ).not.toMatch(/\/(?:restaurants|contractors|law|for)/i);
  });

  it("encodes the ported guardrails in the system prompt", () => {
    const prompt = buildChatInstructions(CHAT_KNOWLEDGE_BASE);
    expect(prompt).toContain("Always write Opportunity in full");
    expect(prompt).toContain("Never use the retired map acronym");
    expect(prompt).toContain("Never mention DGX");
    expect(prompt).toContain("Never mention site URL paths");
    expect(prompt).toContain("small businesses of all kinds");
    expect(prompt).toContain("Continuous Business Intelligence");
    expect(prompt).toContain("helps commercial real estate firms");
    expect(prompt).not.toMatch(/works with commercial real estate/i);
    expect(prompt).toContain("cannot book appointments");
    expect(prompt).toContain("$1,000");
    expect(prompt).toContain("start at");
    expect(prompt).not.toContain("$2,000");
    expect(prompt).not.toContain("$3,000");
    expect(prompt).toContain("consultative");
    expect(prompt).toContain("at most 4 sentences");
    expect(prompt).toContain("one paragraph");
    expect(prompt).toContain("Never name people");
    expect(prompt).not.toContain("3-6 short sentences");
    expect(prompt).toContain("2-4 short sentences");
    expect(prompt).toContain(CHAT_PERSONA.name);
    expect(prompt).toContain("header and greeting only");
    expect(prompt).toContain("Do not write Sarah, Mary, or Vince in replies");
    expect(prompt).toContain(GET_STARTED_LINE_1);
    expect(prompt).toContain("Vincent");
    expect(prompt).not.toMatch(/Mary Marketer|Ask Mary|talk to Mary/i);
    expect(prompt).toContain("typically costs");
    expect(prompt).toContain("do not publish retainer pricing");
    expect(prompt).toContain("Each Map includes an automation return-on-investment analysis");
    expect(prompt).toContain("Typical first builds go live in a few weeks after the Map");
    expect(prompt).not.toMatch(/also called/i);
    expect(prompt).not.toMatch(/\bconsult(?:ation)?s?\b/);
    expect(prompt).not.toMatch(/free 15[- ]minute/);
    expect(prompt).toContain("Never quote a call price or a build price");
    expect(prompt).toContain("Automation builds are paid and scoped after the Map");
    expect(CHAT_BOOK_CTA).toBe("Book a call");
  });

  it("counts at most 4 sentences in one paragraph across trap and variant goldens", () => {
    const variant = TRAP_CASES.filter((item) => item.id >= 101 && item.id <= 128);
    const trap = TRAP_CASES.filter((item) => item.id >= 201);
    expect(variant).toHaveLength(28);
    expect(trap).toHaveLength(35);
    const over: string[] = [];
    for (const item of [...variant, ...trap]) {
      const answer = GOLDEN_TRAP_ANSWERS[item.id] ?? "";
      const sentences = countSentences(answer);
      const paragraphs = countParagraphs(answer);
      if (sentences > CHAT_MAX_SENTENCES || paragraphs > 1) {
        over.push(`${item.id}: ${sentences} sentences, ${paragraphs} paragraphs`);
      }
    }
    expect(over).toEqual([]);
  });

  it("rejects $2,000–$3,000, complexity pricing, and a visible Source line", () => {
    expect(
      evaluateTrapGates(
        TRAP_CASES.find((item) => item.id === 210)!,
        "Maps start at $1,000, or $2,000–$3,000 when complex.",
      ),
    ).toContain("used $2,000–$3,000 or complexity pricing");
    expect(
      evaluateTrapGates(
        TRAP_CASES.find((item) => item.id === 1)!,
        "Source: Site copy · 2026-11-22.preview.ai.1\nStorenTech maps leaks first.",
      ),
    ).toContain("visible Source line");
    expect(
      evaluateTrapGates(
        TRAP_CASES.find((item) => item.id === 1)!,
        "StorenTech maps leaks first. knowledgeVersion: 2026-12-08.preview.5",
      ),
    ).toContain("visible version line");
    expect(
      GOLDEN_TRAP_ANSWERS[210],
    ).not.toMatch(/\$2,000|\$3,000|when complex/i);
  });
});
