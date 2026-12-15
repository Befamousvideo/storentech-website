import { describe, expect, it } from "vitest";
import { answerChat } from "@/lib/chat/answer";
import {
  hasVisitorGuardrailViolation,
} from "@/lib/chat/visitor-copy";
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
  expect(text, question).toMatch(/Book a call/i);
  expect(text, question).not.toMatch(/Start AI Opportunity Map interview/i);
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
    }
  });
});
