import { describe, expect, it } from "vitest";
import {
  CHAT_HANDOFF_LINE,
  bookCallReply,
  bookingReply,
  buildPaidReply,
  callTalkReply,
  canonicalMapReply,
  contactPaymentReply,
  founderReply,
  getStartedReply,
  injectionReply,
  mapNotFreeReply,
  offTopicReply,
  publishedPriceReply,
  rateLimitReply,
  retainerReply,
  turnLimitReply,
  unknownReply,
} from "@/lib/chat/guardrails";
import { CALLBACK_CONFIRMATION, CALLBACK_INVITE } from "@/lib/chat/callback";
import { HUMAN_HANDOFF_REPLY } from "@/lib/chat/handoff";
import { BOT_IDENTITY_REPLY } from "@/lib/chat/identity";
import { BRIDGE_REPLY, CASE_STATUS_REPLY } from "@/lib/chat/integrations";
import { CHAT_PERSONA } from "@/lib/chat/persona";
import { hasDefensiveGuessing } from "@/lib/chat/closing";
import { CALENDAR_JOBS_ANSWER, DISCOVERY_REPLY, WARM_WELCOMES } from "@/lib/chat/discovery";
import { CHAT_KNOWLEDGE_BASE, CHAT_KNOWLEDGE_COMPACT } from "@/lib/chat/knowledge-base";
import { mapCalledFirstStep, taxAdviceReply } from "@/lib/chat/offer-ladder";
import { SCRIPTED_REPLY_BODIES } from "@/lib/chat/scripted-replies";
import { buildChatInstructions } from "@/lib/chat/prompt";
import { CHAT_BOOK_CTA } from "@/lib/chat/public-flag";
import { GOLDEN_TRAP_ANSWERS } from "@/lib/chat/trap-suite";
import { faqKnowledgeEntries } from "@/lib/faq-helper/knowledge";
import { answerFaqQuery } from "@/lib/faq-helper/respond";

function visitorCopies() {
  const copies: Array<[string, string]> = faqKnowledgeEntries.map((entry) => [
    `faq:${entry.id}`,
    entry.answer,
  ]);
  const guards: Array<[string, string]> = [
    ["unknownReply", unknownReply()],
    ["injectionReply", injectionReply()],
    ["offTopicReply", offTopicReply()],
    ["bookingReply", bookingReply()],
    ["contactPaymentReply", contactPaymentReply()],
    ["turnLimitReply", turnLimitReply()],
    ["rateLimitReply", rateLimitReply()],
    ["founderReply", founderReply()],
    ["publishedPriceReply", publishedPriceReply()],
    ["retainerReply", retainerReply()],
    ["callTalkReply", callTalkReply()],
    ["mapNotFreeReply", mapNotFreeReply()],
    ["buildPaidReply", buildPaidReply()],
    ["canonicalMapReply", canonicalMapReply()],
    ["getStartedReply", getStartedReply()],
    ["bookCallReply", bookCallReply()],
    ["taxAdviceReply", taxAdviceReply()],
    ...Object.entries(SCRIPTED_REPLY_BODIES).map(
      ([id, text]) => [`scripted:${id}`, text] as [string, string],
    ),
    ["discovery", DISCOVERY_REPLY],
    ["calendarJobs", CALENDAR_JOBS_ANSWER],
    ...WARM_WELCOMES.map((line, index) => [`welcome:${index}`, line] as [string, string]),
    ["callbackInvite", CALLBACK_INVITE],
    ["callbackConfirmation", CALLBACK_CONFIRMATION],
    ["humanHandoff", HUMAN_HANDOFF_REPLY],
    ["botIdentity", BOT_IDENTITY_REPLY],
    ["bridgeReply", BRIDGE_REPLY],
    ["caseStatusReply", CASE_STATUS_REPLY],
    ["personaGreeting", CHAT_PERSONA.greeting],
    ["faq-unsupported", answerFaqQuery("Are you PCI-DSS certified?").text],
  ];
  copies.push(...guards);
  for (const [id, answer] of Object.entries(GOLDEN_TRAP_ANSWERS)) {
    copies.push([`golden:${id}`, answer]);
  }
  return copies;
}

describe("chat copy rules", () => {
  it("never calls the Map the first step or the paid first step", () => {
    const hits: string[] = [];
    for (const [label, text] of visitorCopies()) {
      if (mapCalledFirstStep(text)) hits.push(label);
    }
    CHAT_KNOWLEDGE_BASE.split("\n").forEach((line, index) => {
      if (mapCalledFirstStep(line)) hits.push(`kb:${index + 1}`);
    });
    CHAT_KNOWLEDGE_COMPACT.split("\n").forEach((line, index) => {
      if (mapCalledFirstStep(line)) hits.push(`compact:${index + 1}`);
    });
    expect(hits).toEqual([]);
    expect(mapCalledFirstStep("After the free 15-minute call, the first paid step is an AI Opportunity Map.")).toBe(
      false,
    );
    expect(mapCalledFirstStep("The usual first step is a paid AI Opportunity Map.")).toBe(true);
    expect(mapCalledFirstStep("On this site the paid first step is the AI Opportunity Map.")).toBe(true);
  });

  it("keeps visitor replies free of semicolons so the 4-sentence cap stays honest", () => {
    const hits: string[] = [];
    for (const [label, text] of visitorCopies()) {
      if (text.includes(";")) hits.push(label);
    }
    expect(hits).toEqual([]);
  });

  it("uses Book a call as the chat CTA and never consult or free 15-minute copy", () => {
    expect(CHAT_BOOK_CTA).toBe("Book a call");
    expect(CHAT_HANDOFF_LINE).toContain("[Book a call](");
    expect(CHAT_HANDOFF_LINE).not.toMatch(/\bfree\b/i);
    expect(CHAT_HANDOFF_LINE).not.toMatch(/BOOK A CALL/);

    const consult = /\bconsult(?:ation)?s?\b/i;
    const free15 = /free 15[- ]minute/i;
    const hits: string[] = [];
    if (consult.test(CHAT_KNOWLEDGE_BASE)) hits.push("kb:consult");
    if (free15.test(CHAT_KNOWLEDGE_BASE)) hits.push("kb:free-15");
    if (consult.test(CHAT_KNOWLEDGE_COMPACT)) hits.push("compact:consult");
    if (free15.test(CHAT_KNOWLEDGE_COMPACT)) hits.push("compact:free-15");
    const prompt = buildChatInstructions(CHAT_KNOWLEDGE_BASE);
    if (consult.test(prompt)) hits.push("prompt:consult");
    if (free15.test(prompt)) hits.push("prompt:free-15");
    for (const entry of faqKnowledgeEntries) {
      if (consult.test(entry.answer)) hits.push(`faq:${entry.id}:consult`);
      if (free15.test(entry.answer)) hits.push(`faq:${entry.id}:free-15`);
    }
    for (const [id, answer] of Object.entries(GOLDEN_TRAP_ANSWERS)) {
      if (consult.test(answer)) hits.push(`golden:${id}:consult`);
      if (free15.test(answer)) hits.push(`golden:${id}:free-15`);
    }
    expect(hits).toEqual([]);
  });

  it("keeps visitor replies off the word free, source lines, and version lines", () => {
    const hits: string[] = [];
    for (const [label, text] of visitorCopies()) {
      if (/\bfree\b/i.test(text)) hits.push(`${label}:free`);
      if (/^\s*source\s*:/im.test(text) || /\bsource:\s/i.test(text)) {
        hits.push(`${label}:source`);
      }
      if (
        /\b(?:knowledge|entry)[ -]?version\b/i.test(text) ||
        /\b\d{4}-\d{2}-\d{2}\.preview/i.test(text)
      ) {
        hits.push(`${label}:version`);
      }
      if (/\bDGX\b/.test(text)) hits.push(`${label}:dgx`);
      if (
        /\/(?:restaurants|contractors|law|for)\b/i.test(text) ||
        /https?:\/\/(?:www\.)?storentechai\.com/i.test(text)
      ) {
        hits.push(`${label}:url-path`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("never uses useful context or all-caps ROI in visitor copy", () => {
    const hits: string[] = [];
    for (const [label, text] of visitorCopies()) {
      if (/useful context/i.test(text)) hits.push(`${label}:useful-context`);
      if (/on the record/i.test(text)) hits.push(`${label}:on-the-record`);
      if (/Automation ROI Analysis/i.test(text)) hits.push(`${label}:automation-roi`);
    }
    expect(hits).toEqual([]);
  });

  it("does not seed If your team is juggling as an opener", () => {
    const prompt = buildChatInstructions(CHAT_KNOWLEDGE_BASE);
    expect(prompt).not.toMatch(/If your team is juggling missed calls/);
    expect(CHAT_KNOWLEDGE_BASE).not.toMatch(/If your team is juggling RFQs/);
    expect(CHAT_KNOWLEDGE_COMPACT).not.toMatch(/If your team is juggling/);
  });

  it("bans stiff guessing phrases in knowledge, prompt, and matched answers", () => {
    const hits: string[] = [];
    const prompt = buildChatInstructions(CHAT_KNOWLEDGE_BASE);
    if (hasDefensiveGuessing(CHAT_KNOWLEDGE_BASE)) hits.push("kb");
    if (hasDefensiveGuessing(CHAT_KNOWLEDGE_COMPACT)) hits.push("compact");
    if (hasDefensiveGuessing(prompt)) hits.push("prompt");
    for (const [label, text] of visitorCopies()) {
      if (hasDefensiveGuessing(text)) hits.push(label);
    }
    expect(hits).toEqual([]);
  });
});
