import { describe, expect, it } from "vitest";
import {
  CHAT_HANDOFF_LINE,
  CHAT_MAX_SENTENCES,
  countParagraphs,
  countSentences,
  filterReply,
  looksLikeMapPriceLead,
  MAP_PRICE_LINE,
  MAP_PRICE_THEN_CTA,
  MAP_WHAT_SENTENCE_1,
  MAP_WHAT_SENTENCE_2,
  publishedPriceReply,
  retainerReply,
  sanitizeRetainerReply,
} from "@/lib/chat/guardrails";
import { CHAT_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";
import { BUILD_NO_PRICE_LINE, BUILD_PAID_LINE, SERVICES_ANSWER, getStartedReply } from "@/lib/chat/offer-ladder";
import { CHAT_BOOK_CTA, CHAT_INTERVIEW_CTA } from "@/lib/chat/public-flag";

describe("chat reply filters", () => {
  it("does not redact CTA labels, Use, or site/product terms", () => {
    const raw = `Use ${CHAT_INTERVIEW_CTA} or ${CHAT_BOOK_CTA}`;
    expect(filterReply(raw, CHAT_KNOWLEDGE_BASE)).toBe(CHAT_HANDOFF_LINE);

    const unquoted = `Use Start AI Opportunity Map interview or ${CHAT_BOOK_CTA}`;
    const kept = filterReply(unquoted, CHAT_KNOWLEDGE_BASE);
    expect(kept).not.toContain("Start AI Opportunity Map interview");
    expect(kept).toContain(CHAT_BOOK_CTA);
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
    expect(product).toContain("automation return-on-investment analysis");
    expect(product).not.toMatch(/\bROI\b/);
  });

  it("strips source and version lines so visitors never see them", () => {
    const stripped = filterReply(
      "Source: Site copy · 2026-11-22.preview.ai.1\nStorenTech maps leaks first. Book a call.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(stripped).not.toMatch(/Source:/i);
    expect(stripped).not.toMatch(/2026-11-22\.preview/i);
    expect(stripped).not.toMatch(/knowledgeVersion/i);
    expect(stripped).toMatch(/StorenTech maps leaks first/i);

    const versioned = filterReply(
      "StorenTech maps leaks first. knowledgeVersion: 2026-12-08.preview.5",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(versioned).not.toMatch(/knowledgeVersion/i);
    expect(versioned).not.toMatch(/2026-12-08\.preview/i);
  });

  it("still redacts unpublished person names", () => {
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).not.toContain(
      "Vincent Jackson",
    );
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).not.toMatch(
      /Ask Vincent/i,
    );
    expect(filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE)).not.toContain(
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
    expect(leaked).not.toMatch(/timing with Vincent/i);
    expect(leaked).not.toMatch(/\bMary\b/i);
    expect(leaked).not.toMatch(/,\s*Operator\b/);
    expect(leaked).not.toContain(CHAT_INTERVIEW_CTA);
    expect(leaked).toContain(CHAT_BOOK_CTA);

    const titled = filterReply("Call Sarah, Operator for a callback.", CHAT_KNOWLEDGE_BASE);
    expect(titled).not.toMatch(/\bSarah\b/i);
    expect(titled).not.toContain(CHAT_INTERVIEW_CTA);
    expect(titled).toContain(CHAT_BOOK_CTA);

    const phone = filterReply(
      "Call 714-613-8557 and ask for Sarah.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(phone).not.toMatch(/714/);
    expect(phone).not.toContain("tel:");
    expect(phone).not.toMatch(/\bSarah\b/i);
  });

  it("repairs a reply cut off after or with a complete CTA line", () => {
    const services = SERVICES_ANSWER;
    const cut = `${services} Use "${CHAT_INTERVIEW_CTA}" or`;
    const fixed = filterReply(cut, CHAT_KNOWLEDGE_BASE);
    expect(fixed).toBe(`${services} ${CHAT_HANDOFF_LINE}`);
    expect(fixed.endsWith(CHAT_HANDOFF_LINE)).toBe(true);
    expect(countSentences(fixed)).toBeLessThanOrEqual(CHAT_MAX_SENTENCES);
    expect(fixed).not.toMatch(/ or$/);
    expect(fixed).not.toMatch(/"Book a$/);
  });

  it("repairs a reply cut off at Book a with a complete CTA line", () => {
    const services = SERVICES_ANSWER;
    const cut = `${services} Use "${CHAT_INTERVIEW_CTA}" or "Book a`;
    const fixed = filterReply(cut, CHAT_KNOWLEDGE_BASE);
    expect(fixed).toBe(`${services} ${CHAT_HANDOFF_LINE}`);
    expect(fixed.endsWith(CHAT_HANDOFF_LINE)).toBe(true);
    expect(countSentences(fixed)).toBeLessThanOrEqual(CHAT_MAX_SENTENCES);
    expect(fixed).not.toMatch(/ or$/);
    expect(fixed).not.toMatch(/"Book a$/);
    expect(fixed).toContain("[Book a call](");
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

  it("strips unasked build, retainer, and price sentences", () => {
    const leaked = filterReply(
      "Chasing documents is a common crunch for firms your size. Automation builds are paid and scoped after the AI Opportunity Map. We do not publish a build price. We do not publish retainer pricing. AI Opportunity Maps start at $1,000. What do you use for client documents and practice management?",
      CHAT_KNOWLEDGE_BASE,
      "Chasing clients for documents takes forever.",
    );
    expect(leaked).not.toContain(BUILD_PAID_LINE);
    expect(leaked).not.toContain(BUILD_NO_PRICE_LINE);
    expect(leaked).not.toMatch(/retainer pricing/i);
    expect(leaked).not.toContain(MAP_PRICE_LINE);
    expect(leaked).toMatch(/Chasing documents is a common crunch/i);

    const asked = filterReply(
      `${MAP_PRICE_LINE} Typical first builds go live in a few weeks after the Map.`,
      CHAT_KNOWLEDGE_BASE,
      "How much does it cost?",
    );
    expect(asked).toContain(MAP_PRICE_LINE);
  });

  it("drops a repeated Map-rank sentence", () => {
    const doubled = filterReply(
      "ServiceTitan is on the record for dispatch. The AI Opportunity Map ranks how that meets the dispatch software you named. The AI Opportunity Map ranks what to build first.",
      CHAT_KNOWLEDGE_BASE,
      "We use ServiceTitan.",
    );
    expect((doubled.match(/The AI Opportunity Map ranks/gi) ?? []).length).toBe(1);
    expect(doubled).not.toMatch(/useful context/i);
    expect(doubled).not.toMatch(/on the record/i);
  });

  it("strips all-caps ROI and useful-context sentences from chat replies", () => {
    const chat = filterReply(
      "JobBOSS is useful context. Each Map includes an Automation ROI Analysis. Book a call.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(chat).not.toMatch(/useful context/i);
    expect(chat).not.toMatch(/\bROI\b/);
    expect(chat).toMatch(/return-on-investment analysis/i);
  });

  it("keeps one CRE ask when the model pairs role and portfolio size", () => {
    const text = filterReply(
      "StorenTech helps commercial real estate firms. Are you a brokerage, an owner, or an investor, and about how many properties are in the portfolio?",
      CHAT_KNOWLEDGE_BASE,
      "Can you analyze deals and acquisitions?",
    );
    expect(text).toMatch(/Are you a brokerage, an owner, or an investor\?/);
    expect(text).not.toMatch(/how many properties/i);
    expect((text.match(/\?/g) ?? []).length).toBe(1);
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

  const mapVariants = [
    "What is an AI Opportunity Map?",
    "what's this opportunity mapping thing",
    "What is the map?",
    "what's the map",
    "Tell me about the AI Opportunity Map",
    "What is an Automation ROI Analysis?",
  ];

  it("puts the exact Map price line immediately before the CTA on Map variants", () => {
    const dropped = `${MAP_WHAT_SENTENCE_1} ${MAP_WHAT_SENTENCE_2} ${CHAT_HANDOFF_LINE}`;
    for (const question of mapVariants) {
      const reply = filterReply(dropped, CHAT_KNOWLEDGE_BASE, question);
      expect(reply, question).toContain(MAP_PRICE_THEN_CTA);
      expect(reply, question).toMatch(
        new RegExp(`${escapeRegExp(MAP_PRICE_LINE)}\\s+${escapeRegExp(CHAT_HANDOFF_LINE)}`),
      );
      expect(countSentences(reply), question).toBe(4);
      expect(countSentences(reply), question).toBeLessThanOrEqual(CHAT_MAX_SENTENCES);
      expect(reply, question).toMatch(/^An AI Opportunity Map is /);
      expect(reply, question).not.toMatch(/^Each Map includes an Automation ROI Analysis:/);
      expect(reply, question).toContain("Each Map includes an automation return-on-investment analysis");
      expect(reply, question).not.toMatch(/\bROI\b/);
      expect(reply, question).toContain("usually exceeds 40 pages");
      expect(reply, question).toContain("major cash and time savings");
      expect(reply, question).not.toMatch(/\$2,000/);
      expect(reply, question).not.toMatch(/typically costs/i);
      expect(reply.split(/\$/g).length - 1, question).toBe(1);
    }
  });

  it("inserts the Map price line before the CTA when the model omits it", () => {
    const withoutPrice = `${MAP_WHAT_SENTENCE_1} ${MAP_WHAT_SENTENCE_2}`;
    const inserted = filterReply(withoutPrice, CHAT_KNOWLEDGE_BASE, "What is an AI Opportunity Map?");
    expect(inserted).toBe(`${withoutPrice} ${MAP_PRICE_THEN_CTA}`);
    expect(inserted.startsWith("An AI Opportunity Map is")).toBe(true);
    expect(inserted.endsWith(MAP_PRICE_THEN_CTA)).toBe(true);
    expect(countSentences(inserted)).toBe(4);

    const awkward =
      "Each Map includes an automation return-on-investment analysis: the AI Opportunity Map is a comprehensive deep-dive report on your business — not a quick assessment or a generic checklist. A typical report identifies major cash and time savings and usually exceeds 40 pages.";
    const rewritten = filterReply(awkward, CHAT_KNOWLEDGE_BASE, "What is an AI Opportunity Map?");
    expect(rewritten).toMatch(/^An AI Opportunity Map is /);
    expect(rewritten).not.toMatch(/^Each Map includes an automation return-on-investment analysis:/);
    expect(rewritten).toContain(MAP_PRICE_THEN_CTA);
    expect(countSentences(rewritten)).toBe(4);

    const close =
      "An AI Opportunity Map is a comprehensive deep-dive report on your business — not a quick assessment or a generic checklist. Each Map includes an automation return-on-investment analysis, and a typical report identifies major cash and time savings and usually exceeds 40 pages.";
    const kept = filterReply(close, CHAT_KNOWLEDGE_BASE, "what's the map");
    expect(kept).toBe(`${close} ${MAP_PRICE_THEN_CTA}`);
    expect(kept.startsWith("An AI Opportunity Map is")).toBe(true);

    const services = SERVICES_ANSWER;
    const servicesReply = filterReply(
      `${services} ${CHAT_HANDOFF_LINE}`,
      CHAT_KNOWLEDGE_BASE,
      "What can you tell me about your services?",
    );
    expect(servicesReply).toBe(`${services} ${CHAT_HANDOFF_LINE}`);
    expect(servicesReply).not.toContain(MAP_PRICE_LINE);

    const cost = publishedPriceReply();
    const costReply = filterReply(cost, CHAT_KNOWLEDGE_BASE, "How much does it cost?");
    expect(costReply).toBe(cost);
    expect(costReply).toContain("We do not publish other prices here.");
  });

  it("rewrites free consult, free Map, and free build claims", () => {
    const consult = filterReply(
      "Yes, the consultation is free.",
      CHAT_KNOWLEDGE_BASE,
      "Is the consultation free?",
    );
    expect(consult).toMatch(/\[Book a call\]\([^)]+\) to talk through your business\./);
    expect(consult).toContain("The AI Opportunity Map is the first paid step.");
    expect(consult).not.toContain("AI Opportunity Maps start at $1,000.");
    expect(consult).not.toMatch(/\bconsult(?:ation)?s?\b/i);
    expect(consult).not.toMatch(/\bfree\b/i);
    expect(consult).not.toMatch(/\$2,000|\$500|\$200/);
    expect(consult).toContain("[Book a call](");

    const map = filterReply("The Map is free.", CHAT_KNOWLEDGE_BASE, "Is the Map free?");
    expect(map).toMatch(/AI Opportunity Map is paid/i);
    expect(map).toContain("AI Opportunity Maps start at $1,000.");
    expect(map).toMatch(/^The AI Opportunity Map is paid\./);
    expect(map).not.toMatch(/\bmaps? (?:is|are) free\b/i);

    const build = filterReply(
      "Yes, the automation build is free and costs $500.",
      CHAT_KNOWLEDGE_BASE,
      "Is the automation build free?",
    );
    expect(build).toMatch(/Automation builds are paid/i);
    expect(build).toMatch(/scoped after the AI Opportunity Map/i);
    expect(build).not.toContain("AI Opportunity Maps start at $1,000.");
    expect(build).not.toMatch(/\$\d/);
    expect(build).not.toMatch(/build is free/i);

    const leaked = filterReply(
      "We offer a free consult for $200.",
      CHAT_KNOWLEDGE_BASE,
      "What services do you offer?",
    );
    expect(leaked).not.toMatch(/\bconsult(?:ation)?s?\b/i);
    expect(leaked).not.toMatch(/\bfree\b/i);
    expect(leaked).not.toContain("$200");
  });

  it("rejects a Book a call closing that lost its subject", () => {
    const restored = filterReply(
      "[Book a call](https://calendar.app.google/7KkoctujrZtnzhjU7) so can learn about your business.",
      CHAT_KNOWLEDGE_BASE,
      "Where would AI help?",
    );
    expect(restored).toMatch(/\[Book a call\]\(/);
    expect(restored).not.toMatch(/so can learn about your business/);
    expect(restored).not.toMatch(/so Vincent can learn about your business/);
  });

  it("keeps Vincent in the learn-about-your-business close without a Book a call link", () => {
    const next = filterReply(
      "so Vincent can learn about your business.",
      CHAT_KNOWLEDGE_BASE,
      "Where would AI help?",
    );
    expect(next).toMatch(/\[Book a call\]\(/);
    expect(next).not.toMatch(/so can learn about your business/);
    expect(next).not.toMatch(/so Vincent can learn about your business/i);
  });

  it("keeps Vincent on get-started and in the booking closing", () => {
    expect(filterReply("placeholder", CHAT_KNOWLEDGE_BASE, "How do I get started?")).toBe(
      getStartedReply(),
    );
    expect(getStartedReply()).toContain("Vincent");
    expect(getStartedReply()).toContain("[Book a call](");
    const stripped = filterReply("Ask Vincent Jackson next.", CHAT_KNOWLEDGE_BASE);
    expect(stripped).not.toContain("Vincent Jackson");
    expect(stripped).not.toMatch(/\bVincent\b/);
    expect(stripped).toContain("[Book a call](");
    expect(
      filterReply("The 15-minute call is free.", CHAT_KNOWLEDGE_BASE, "Is the 15-minute call free?"),
    ).toMatch(/\[Book a call\]\([^)]+\) to talk through your business\./);
  });

  it("does not append Book a call after a discovery question", () => {
    const asked =
      "Manufacturing is a good fit for this. About how many people or plants do you run?";
    const filtered = filterReply(asked, CHAT_KNOWLEDGE_BASE, "I own a mfg company.");
    expect(filtered).toMatch(/About how many people or plants do you run\?/);
    expect(filtered).not.toMatch(/Book a call/i);
  });

  it("rewrites invented NDA claims to the approved confidentiality lines", () => {
    const rewritten = filterReply(
      "We use strict nondisclosure terms and a secure, controlled environment.",
      CHAT_KNOWLEDGE_BASE,
      "How do you protect confidential client information?",
    );
    expect(rewritten).toMatch(/do not publish or share client names/i);
    expect(rewritten).toMatch(/Anonymized examples/i);
    expect(rewritten).not.toMatch(/nondisclosure|secure, controlled|SOC 2|HIPAA|encryption/i);
  });

  it("keeps product names like JobBOSS and capitalizes sentences after name stripping", () => {
    const reflected = filterReply(
      "Thanks for sharing that. Using Excel and JobBOSS, StorenTech can build a quote-to-cash flow.",
      CHAT_KNOWLEDGE_BASE,
      "We use Excel and JobBOSS.",
    );
    expect(reflected).toMatch(/Excel/);
    expect(reflected).toMatch(/JobBOSS/);
    expect(reflected).not.toMatch(/a StorenTech specialist and JobBOSS/);
    expect(reflected).toMatch(/Thanks for sharing that\. [A-Z]/);

    const named = filterReply(
      "Thanks for sharing that. Sarah and JobBOSS, StorenTech can build a quote flow.",
      CHAT_KNOWLEDGE_BASE,
      "We use JobBOSS.",
    );
    expect(named).not.toMatch(/\bSarah\b/);
    expect(named).toMatch(/JobBOSS/);
    expect(named).toMatch(/Thanks for sharing that\. [A-Z]/);
  });

  it("rewrites we-can-help, works-with, and our-clients phrasing", () => {
    const shopify = filterReply(
      "Yes, we can help with abandoned carts. StorenTech works with Shopify stores.",
      CHAT_KNOWLEDGE_BASE,
      "Can you help with abandoned carts?",
    );
    expect(shopify).not.toMatch(/\bwe can help\b/i);
    expect(shopify).not.toMatch(/\bwe help\b/i);
    expect(shopify).not.toMatch(/\bworks with\b/i);
    expect(shopify).toMatch(/StorenTech can help/i);

    const roi = filterReply(
      "We cannot promise an exact ROI or exact payback from a quote.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(roi).not.toMatch(/exact ROI/i);
    expect(roi).not.toMatch(/exact payback/i);

    const ranking = filterReply(
      "The Map ranks exactly which leaks to fix for your exact setup.",
      CHAT_KNOWLEDGE_BASE,
      "Where would AI help a machine shop?",
    );
    expect(ranking).not.toMatch(/ranks exactly which/i);
    expect(ranking).not.toMatch(/your exact setup/i);
    expect(ranking).toMatch(/ranks which/i);
  });

  it("turns semicolons into sentences and drops a repeated Map-rank line", () => {
    const rewritten = filterReply(
      "After-hours job details can be captured and handed to your team; the AI Opportunity Map ranks how that meets the dispatch software you named. The AI Opportunity Map ranks what to build first.",
      CHAT_KNOWLEDGE_BASE,
      "What would you automate first?",
    );
    expect(rewritten).not.toContain(";");
    expect((rewritten.match(/The AI Opportunity Map ranks/gi) ?? []).length).toBe(1);
  });

  it("rewrites Map-as-first-step wording", () => {
    const rewritten = filterReply(
      "The paid first step is the AI Opportunity Map. AI Opportunity Maps start at $1,000. We do not publish other prices here.",
      CHAT_KNOWLEDGE_BASE,
      "How much is an AI Opportunity Map?",
    );
    expect(rewritten).not.toMatch(/\b(?:paid )?first step\b/i);
    expect(rewritten).toMatch(/first paid step/i);
    expect(rewritten).toContain("AI Opportunity Maps start at $1,000.");
  });
});

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
