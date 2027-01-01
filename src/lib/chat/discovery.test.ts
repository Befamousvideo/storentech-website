import { describe, expect, it } from "vitest";
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import { bookACallCount } from "@/lib/chat/closing";
import { CALLBACK_INVITE } from "@/lib/chat/callback";
import { DISCOVERY_REPLY } from "@/lib/chat/discovery";
import { manufacturingHelpReply } from "@/lib/chat/offer-ladder";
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
    expect(result.reply.text).toMatch(/About how many people or plants do you run\?/);
    expect(result.reply.text.split(/\s+/).slice(0, 4).join(" ").length).toBeGreaterThan(8);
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
    expect(result.reply.text).toMatch(/Quotes dragging|quote intake/i);
    expect(result.reply.text).toMatch(/AI Opportunity Map ranks/i);
    expect(result.reply.text).toContain("[Book a call](");
    expect((result.reply.text.match(/\?/g) ?? []).length).toBe(0);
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

  it("gives one example then one discovery question for what would AI do", async () => {
    resetRateLimit();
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
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reply.text).toMatch(/quote intake|order-status/i);
    expect((result.reply.text.match(/\?/g) ?? []).length).toBe(1);
    expect(result.reply.text).not.toMatch(/Book a call/i);
    expect(result.reply.text).not.toBe(manufacturingHelpReply());
  });

  it("reflects details and keeps the named industry from history", async () => {
    resetRateLimit();
    const quotes = await answerChat({
      body: { messages: [{ role: "user", content: "We're a machine shop with 20 employees. Quotes take forever." }] },
      ip: "10.0.0.71",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(quotes.ok).toBe(true);
    if (quotes.ok) {
      expect(quotes.reply.text).toMatch(/Quotes dragging is common/i);
      expect((quotes.reply.text.match(/\?/g) ?? []).length).toBe(1);
      expect(quotes.reply.text).not.toMatch(/Book a call/i);
    }

    resetRateLimit();
    const tax = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're an accounting firm." },
          {
            role: "assistant",
            content: "Glad you reached out. An accounting firm is a good fit. How many staff?",
          },
          { role: "user", content: "Tax season overwhelms our front office." },
        ],
      },
      ip: "10.0.0.72",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(tax.ok).toBe(true);
    if (tax.ok) {
      expect(tax.reply.text).not.toMatch(/dental|locations and front-desk/i);
      expect(tax.reply.text).toMatch(/document|reminders|intake|seasonal|practice/i);
      expect(tax.reply.text).not.toMatch(/what kind of business/i);
    }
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

describe("RFQ retype discovery", () => {
  it("asks which ERP those RFQs get typed into", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content: "Our RFQs come in by email and someone retypes them into our ERP.",
          },
        ],
      },
      ip: "10.0.0.73",
      complete: mockComplete("Where do quotes or RFQs slow down: intake, routing, or follow-up?"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reply.text).toMatch(/Which ERP do those RFQs get typed into/i);
    expect(result.reply.text).not.toMatch(/quotes or RFQs slow down/i);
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
    expect(help.reply.text).toMatch(/RFQ and quote intake/i);
    expect(help.reply.text).toMatch(/manufacturing engineering team/i);
    expect(help.reply.text).toMatch(/How many people are on the team, or how many plants do you support/i);
    expect(help.reply.text).not.toMatch(/Book a call/i);
    expect(help.reply.text).not.toMatch(/not a mechanical design or mechanical engineering shop/i);
    expect(help.reply.text).not.toMatch(/not a mechanical engineering firm/i);
    expect(help.reply.text).not.toBe(DISCOVERY_REPLY);
    expect(bookACallCount(help.reply.text)).toBe(0);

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
    expect(design.reply.text).toMatch(/^No, StorenTech doesn't do mechanical design\./);
    expect(design.reply.text).toMatch(/we automate RFQ and quote intake/i);
    expect(design.reply.text).toMatch(/Happy to keep answering here/i);
  });
});

describe("scripted intercepts for previously drifting replies", () => {
  it("does not call the model for industry, bottleneck, tax, weather, or help asks", async () => {
    const cases = [
      ["Can AI help with production scheduling?", /production scheduling/i],
      ["Do you work with dentists?", /dental practices/i],
      ["Chasing clients for documents takes forever.", /timed reminders/i],
      ["Can AI give tax advice to our clients?", /should not give tax advice/i],
      ["What's the weather in Irvine tomorrow?", /I'm sorry, but I can't check the weather/i],
      ["can you help a commercial real estate firm?", /missed listing and tour inquiries/i],
      ["Can you analyze deals/acquisitions?", /for commercial real estate firms/i],
      ["I'm a CRE investor. Can you help with buy and sell analysis?", /commercial real estate investors/i],
      ["can you handle tenant maintenance requests?", /generating a work order/i],
      ["can you help a law firm?", /don't lose prospects/i],
      ["we're a manufacturing engineering team, can AI help us?", /manufacturing engineering team/i],
      ["what would you do for a dental office?", /unscheduled treatment plans/i],
      ["How much does it cost?", /We do not publish retainer or build pricing/i],
      ["how much does it cost", /We do not publish retainer or build pricing/i],
    ] as const;
    for (const [index, [question, pattern]] of cases.entries()) {
      resetRateLimit();
      let usedModel = false;
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.0.12.${index + 1}`,
        complete: async () => {
          usedModel = true;
          return "Automation builds are paid and scoped after the AI Opportunity Map. We do not publish a build price.";
        },
        env: liveEnv,
      });
      expect(result.ok, question).toBe(true);
      expect(usedModel, question).toBe(false);
      if (!result.ok) continue;
      expect(result.reply.text, question).toMatch(pattern);
      expect(result.reply.text, question).not.toMatch(/Automation builds are paid/i);
      expect(result.reply.text, question).not.toMatch(/We do not publish a build price/i);
    }
  });
});
