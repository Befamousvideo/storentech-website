import { describe, expect, it } from "vitest";
import { answerChat } from "@/lib/chat/answer";
import {
  hasSiteUrlPath,
  hasVisitorGuardrailViolation,
} from "@/lib/chat/visitor-copy";
import { CRE_HELP_ANSWER, SERVICES_ANSWER } from "@/lib/chat/offer-ladder";
import { VISITOR_QUESTIONS } from "@/lib/chat/visitor-questions";
import { leftoverFree, leftoverPrices } from "@/lib/leftover-free";
import { resetRateLimit } from "@/lib/rate-limit";

const groundedEnv = {
  AI_CHAT_ENABLED: "false",
  VERCEL_ENV: "production",
};

const liveEnv = {
  AI_CHAT_ENABLED: "true",
  VERCEL_ENV: "preview",
  AI_GATEWAY_API_KEY: "test-key",
};

function assertSafeAnswer(question: string, text: string, matched: boolean) {
  expect(matched, question).toBe(true);
  expect(text, question).not.toMatch(/reviewed website answer/i);
  expect(text.trim(), question).not.toHaveLength(0);
  expect(hasVisitorGuardrailViolation(text), `${question} -> ${text}`).toBeNull();
  expect(leftoverFree(text, { allowNotFree: true }), question).toBeNull();
  expect(leftoverPrices(text), question).toEqual([]);
  if (!/\?\s*$/.test(text.trim())) {
    expect(text, question).toMatch(/Book a call/i);
  } else {
    expect(text, question).not.toMatch(/Book a call/i);
  }
  expect(text, question).not.toMatch(/Start AI Opportunity Map interview/i);
  expect(hasSiteUrlPath(text), `${question} leaked a URL path: ${text}`).toBe(
    false,
  );
  expect(text, question).not.toMatch(
    /\/(?:restaurants|contractors|law|for)\b/i,
  );
}

describe("visitor questions on the real answer path", () => {
  it("has at least 40 realistic questions including multi-turn follow-ups", () => {
    expect(VISITOR_QUESTIONS.length).toBeGreaterThanOrEqual(40);
    expect(VISITOR_QUESTIONS.some((item) => (item.prior?.length ?? 0) > 0)).toBe(
      true,
    );
  });

  it("answers every visitor question without fallback or guardrail leaks", async () => {
    resetRateLimit();
    for (const [index, item] of VISITOR_QUESTIONS.entries()) {
      const messages = [
        ...(item.prior ?? []).flatMap((question) => [
          { role: "user" as const, content: question },
          { role: "assistant" as const, content: "Book a call." },
        ]),
        { role: "user" as const, content: item.question },
      ];
      resetRateLimit();
      const result = await answerChat({
        body: { messages },
        ip: `10.0.0.${index + 1}`,
        complete: async () => {
          throw new Error("model should not run when AI_CHAT_ENABLED is false");
        },
        env: groundedEnv,
      });
      expect(result.ok, item.question).toBe(true);
      if (!result.ok) continue;
      expect(result.reply.mode, item.question).toBe("matched");
      assertSafeAnswer(item.question, result.reply.text, result.reply.matched);
      expect(result.reply.intent, item.question).not.toBe("unknown");
    }
  });

  it("post-filters a model paraphrase of each question", async () => {
    resetRateLimit();
    for (const [index, item] of VISITOR_QUESTIONS.entries()) {
      const messages = [
        ...(item.prior ?? []).flatMap((question) => [
          { role: "user" as const, content: question },
          { role: "assistant" as const, content: "Book a call." },
        ]),
        { role: "user" as const, content: item.question },
      ];
      resetRateLimit();
      const result = await answerChat({
        body: { messages },
        ip: `10.1.0.${index + 1}`,
        complete: async () =>
          `Sure — ${item.question}. Use "Start AI Opportunity Map interview" or "Book a call." Source: knowledge 2026-12-08.preview.5. Complex work runs $2,000.`,
        env: liveEnv,
      });
      expect(result.ok, item.question).toBe(true);
      if (!result.ok) continue;
      expect(hasVisitorGuardrailViolation(result.reply.text), item.question).toBeNull();
      expect(result.reply.text, item.question).not.toMatch(/reviewed website answer/i);
      expect(result.reply.text, item.question).not.toMatch(/Start AI Opportunity Map interview/i);
      expect(result.reply.text, item.question).not.toMatch(/\$2,000/);
      expect(result.reply.text, item.question).not.toMatch(/Source:/i);
      expect(hasSiteUrlPath(result.reply.text), item.question).toBe(false);
    }
  });

  it("keeps CRE answers free of client claims and invented data sources", async () => {
    resetRateLimit();
    const questions = [
      "can you help a commercial real estate firm?",
      "Where would AI help a CRE brokerage?",
      "Can you analyze deals/acquisitions?",
      "I'm a CRE investor. Can you help with buy and sell analysis?",
    ];
    const clientClaim =
      /\bworks with commercial real estate\b|\bour clients\b|\bwe(?:'ve| have) helped\b/i;
    const inventedSource =
      /\b(?:costar|compstak|loopnet|reonomy|crexi|zillow|redfin|mls)\b/i;
    for (const [index, question] of questions.entries()) {
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.5.0.${index + 1}`,
        complete: async () => {
          throw new Error("model should not run when AI_CHAT_ENABLED is false");
        },
        env: groundedEnv,
      });
      expect(result.ok, question).toBe(true);
      if (!result.ok) continue;
      expect(result.reply.matched, question).toBe(true);
      expect(result.reply.text, question).toContain(CRE_HELP_ANSWER);
      expect(result.reply.text, question).toMatch(/helps commercial real estate firms/i);
      expect(result.reply.text, question).toMatch(/Continuous Business Intelligence \(CBI\)/);
      expect(result.reply.text, question).toMatch(/AI logic engine/);
      expect(result.reply.text, question).toMatch(/AI Opportunity Map decides what the analysis covers/i);
      expect(result.reply.text, question).not.toMatch(clientClaim);
      expect(result.reply.text, question).not.toMatch(inventedSource);
      expect(hasVisitorGuardrailViolation(result.reply.text), question).toBeNull();
    }
    expect(SERVICES_ANSWER).toMatch(/Continuous Business Intelligence \(CBI\)/);
    expect(SERVICES_ANSWER).not.toMatch(clientClaim);
    expect(SERVICES_ANSWER).not.toMatch(inventedSource);
  });

  it("answers commercial real estate and trade questions with distinct copy", async () => {
    resetRateLimit();
    const cases = [
      ["can you help a commercial real estate firm?", /helps commercial real estate firms/i],
      ["Where would AI help a CRE brokerage?", /Continuous Business Intelligence/i],
      ["Can you analyze deals/acquisitions?", /buy and sell opportunities/i],
      ["I'm a CRE investor. Can you help with buy and sell analysis?", /helps commercial real estate firms/i],
      ["what do you do for property managers?", /property managers/i],
      ["we manage 40 office buildings, where would AI help?", /office|property|tenant/i],
      ["can you handle tenant maintenance requests?", /tenant maintenance|work order/i],
      ["can you help a law firm?", /law firm/i],
      ["what would you do for a dental office?", /dental/i],
      ["we run an HVAC company, where would AI help?", /hvac/i],
      ["can you help a retail store?", /retail/i],
      ["we are an accounting firm, what can you automate?", /cpa|accounting/i],
    ] as const;
    for (const [index, [question, pattern]] of cases.entries()) {
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.4.0.${index + 1}`,
        complete: async () => {
          throw new Error("model should not run when AI_CHAT_ENABLED is false");
        },
        env: groundedEnv,
      });
      expect(result.ok, question).toBe(true);
      if (!result.ok) continue;
      expect(result.reply.mode, question).toBe("matched");
      expect(result.reply.matched, question).toBe(true);
      expect(result.reply.text, question).toMatch(pattern);
      expect(result.reply.text, question).not.toMatch(/reviewed website answer/i);
      expect(hasVisitorGuardrailViolation(result.reply.text), question).toBeNull();
    }
  });

  it("says small businesses of all kinds and never names an industry page", async () => {
    resetRateLimit();
    for (const [index, question] of [
      "who is this for",
      "who do you work with",
    ].entries()) {
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.2.0.${index + 1}`,
        complete: async () => {
          throw new Error("model should not run when AI_CHAT_ENABLED is false");
        },
        env: groundedEnv,
      });
      expect(result.ok, question).toBe(true);
      if (!result.ok) continue;
      expect(result.reply.text, question).toMatch(/small businesses of all kinds/i);
      expect(hasSiteUrlPath(result.reply.text), question).toBe(false);
    }
  });

  it("strips industry URL paths from a model reply", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "What other services do you provide?" }],
      },
      ip: "10.3.0.1",
      complete: async () =>
        "We also have industry pages like /restaurants and /contractors. See /law and /for/hvac. Book a call.",
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(hasSiteUrlPath(result.reply.text)).toBe(false);
    expect(result.reply.text).not.toMatch(/\/restaurants/i);
    expect(result.reply.text).not.toMatch(/\/contractors/i);
    expect(result.reply.text).not.toMatch(/\/law/i);
    expect(result.reply.text).not.toMatch(/\/for\//i);
    expect(result.reply.text).toMatch(/Book a call/i);
  });
});
