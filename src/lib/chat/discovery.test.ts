import { describe, expect, it } from "vitest";
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import { CALLBACK_INVITE } from "@/lib/chat/callback";
import { DISCOVERY_REPLY } from "@/lib/chat/discovery";
import { manufacturingHelpReply, mechanicalDesignReply } from "@/lib/chat/offer-ladder";
import { resetRateLimit } from "@/lib/rate-limit";

const liveEnv = {
  AI_CHAT_ENABLED: "true",
  VERCEL_ENV: "preview",
  AI_GATEWAY_API_KEY: "test-key",
};

function mockComplete(reply: string): ChatComplete {
  return async () => reply;
}

describe("chat discovery", () => {
  it("asks one discovery question when a visitor names their business without details", async () => {
    resetRateLimit();
    const complete = mockComplete("should not run");
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "I own a mfg company in LA" }] },
      ip: "10.0.0.61",
      complete,
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reply.text).toBe(
      "Great, manufacturing is a good fit for this. About how many people or plants do you run?",
    );
    expect(result.reply.text).not.toBe(DISCOVERY_REPLY);
    expect((result.reply.text.match(/\?/g) ?? []).length).toBe(1);
    expect(result.reply.text).not.toMatch(/Opportunity Map/i);
    expect(result.reply.text).not.toMatch(/Book a call/i);
    expect(result.reply.showCallbackForm).toBe(false);
  });

  it("does not ask a second discovery round and tailors from history", async () => {
    resetRateLimit();
    const tailored =
      "If RFQs are sitting in email for a 40-person shop, quote intake and order-status answers are the usual first leaks. Continuous Business Intelligence (CBI) can watch suppliers after the AI Opportunity Map ranks the work. If you want to talk it through, [Book a call](https://calendar.app.google/7KkoctujrZtnzhjU7) and Vincent can walk you through what would help most.";
    const complete: ChatComplete = async ({ messages }) => {
      expect(messages.some((row) => row.content.includes("I own a mfg company"))).toBe(
        true,
      );
      expect(messages.some((row) => row.content.includes("JobBOSS"))).toBe(true);
      return tailored;
    };
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I own a mfg company in LA" },
          { role: "assistant", content: DISCOVERY_REPLY },
          {
            role: "user",
            content:
              "About 40 people. Biggest bottleneck is RFQs sitting in email. We use Excel and JobBOSS.",
          },
        ],
      },
      ip: "10.0.0.62",
      complete,
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reply.text).not.toBe(DISCOVERY_REPLY);
    expect(result.reply.text).toMatch(/RFQ/i);
    expect(result.reply.text).toContain("[Book a call](");
  });

  it("does not intercept when they already asked a product question", async () => {
    resetRateLimit();
    const complete = mockComplete(
      "Unusual shops still have leaks: quoting, scheduling, or order updates. An AI Opportunity Map is how we learn yours before a custom build. Where does work stall today?",
    );
    const result = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content:
              "We run a precision aerospace machine shop. Do you write custom solutions for businesses like ours?",
          },
        ],
      },
      ip: "10.0.0.67",
      complete,
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reply.text).not.toBe(DISCOVERY_REPLY);
    expect(result.reply.text).toMatch(/Opportunity Map/i);
  });

  it("does not repeat discovery when details were already in the first message", async () => {
    resetRateLimit();
    const complete = mockComplete(manufacturingHelpReply());
    const result = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content:
              "We run a manufacturing business in Anaheim with quoting, scheduling, and order updates. What would AI do for us?",
          },
        ],
      },
      ip: "10.0.0.63",
      complete,
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reply.text).toBe(manufacturingHelpReply());
    expect(result.reply.text).not.toBe(DISCOVERY_REPLY);
  });
});

describe("chat callback invite", () => {
  it("invites the callback form when the visitor declines a call", async () => {
    resetRateLimit();
    const complete = mockComplete("should not run");
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "no thanks, I don't want to book a call" }],
      },
      ip: "10.0.0.64",
      complete,
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reply.text).toBe(CALLBACK_INVITE);
    expect(result.reply.showCallbackForm).toBe(true);
    expect(result.reply.text).toContain("request a callback");
    expect(result.reply.text).not.toContain("Vincent");
    expect(result.reply.text).not.toMatch(/\bfree\b/i);
  });
});

describe("manufacturing answers", () => {
  it("leads with the work, and names mechanical design only when asked", async () => {
    resetRateLimit();
    const help = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content: "we're a manufacturing engineering team, can AI help us?",
          },
        ],
      },
      ip: "10.0.0.65",
      complete: mockComplete(manufacturingHelpReply()),
      env: liveEnv,
    });
    expect(help.ok).toBe(true);
    if (!help.ok) return;
    expect(help.reply.text).toBe(manufacturingHelpReply());
    expect(help.reply.text).not.toBe(DISCOVERY_REPLY);

    const design = await answerChat({
      body: {
        messages: [{ role: "user", content: "do you do mechanical design?" }],
      },
      ip: "10.0.0.66",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    expect(design.reply.text).toBe(mechanicalDesignReply());
    expect(design.reply.text).toMatch(/RFQ and quote intake/i);
    expect(design.reply.text).toMatch(/not a mechanical design or mechanical engineering shop/i);
    expect(design.reply.text.indexOf("RFQ")).toBeLessThan(
      design.reply.text.toLowerCase().indexOf("not a mechanical"),
    );
  });
});
