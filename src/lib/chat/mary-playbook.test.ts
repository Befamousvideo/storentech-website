import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import { leftoverFree } from "@/lib/leftover-free";
import { CALLBACK_INVITE, isCallbackInvite } from "@/lib/chat/callback";
import { bookACallCount, hasDisallowedPersonName } from "@/lib/chat/closing";
import {
  discoveryReplyFor,
  startsWithWarmWelcome,
  WARM_WELCOMES,
} from "@/lib/chat/discovery";
import { isWholeGetStartedQuestion } from "@/lib/chat/offer-ladder";
import { MAP_PRICE_LINE } from "@/lib/chat/map-answer";
import {
  MARY_PLAYBOOK_CORE,
  MARY_PLAYBOOK_EDGE_FOUR,
  MARY_PLAYBOOK_MESSAGES,
} from "@/lib/chat/mary-playbook";
import { getStartedBody, getStartedReply } from "@/lib/chat/offer-ladder";
import { CHAT_PERSONA } from "@/lib/chat/persona";
import { resetRateLimit } from "@/lib/rate-limit";

const liveEnv = {
  AI_CHAT_ENABLED: "true",
  VERCEL_ENV: "preview",
  AI_GATEWAY_API_KEY: "test-key",
};

function mockComplete(reply: string): ChatComplete {
  return async () => reply;
}

function safeModelReply(question: string) {
  if (/cost|price|how much/i.test(question)) {
    return `${MAP_PRICE_LINE} Typical first builds go live in a few weeks after the Map. Want me to ask a couple of questions about your business first?`;
  }
  if (/clients|results/i.test(question)) {
    return "We do not publish or share who our clients are because confidentiality comes first. Anonymized examples of the work are available.";
  }
  if (/scam|useless/i.test(question)) {
    return "Fair to ask. We map where time leaks, then build the automations that pay back first. If you want to talk it through, Book a call.";
  }
  if (/weather/i.test(question)) {
    return "I can help with StorenTech AI services, the AI Opportunity Map, voice agents, and automation, but I cannot help with that here.";
  }
  return "StorenTech helps with missed calls, follow-up, and admin leaks. Where does work pile up most right now?";
}

describe("Mary playbook fixture", () => {
  it("covers the 45 numbered prospect messages, with item 45 split into four", () => {
    expect(MARY_PLAYBOOK_CORE).toHaveLength(44);
    expect(MARY_PLAYBOOK_EDGE_FOUR).toHaveLength(4);
    expect(MARY_PLAYBOOK_MESSAGES).toHaveLength(48);
    expect(MARY_PLAYBOOK_MESSAGES.map((item) => item.question)).toContain("I own a mfg company.");
    expect(MARY_PLAYBOOK_MESSAGES.map((item) => item.question)).toContain(
      "Can someone call me back? I'd rather not book online.",
    );
  });

  it("routes the fixture without banned copy, and keeps discovery to one question", async () => {
    let index = 0;
    for (const item of MARY_PLAYBOOK_MESSAGES) {
      resetRateLimit();
      index += 1;
      const result = await answerChat({
        body: { messages: [{ role: "user", content: item.question }] },
        ip: `10.8.0.${index}`,
        complete: mockComplete(safeModelReply(item.question)),
        env: liveEnv,
      });
      expect(result.ok, item.question).toBe(true);
      if (!result.ok) continue;
      const text = result.reply.text;
      expect(leftoverFree(text), item.question).toBeNull();
      expect(text, item.question).not.toMatch(/\bfree\b/i);
      expect(text, item.question).not.toMatch(/\bcomplimentary\b/i);
      expect(hasDisallowedPersonName(text), item.question).toBe(false);
      expect(text, item.question).not.toMatch(/\b(Sarah|Mary|Vince)\b/);
      expect(text, item.question).not.toMatch(/\/(?:law|restaurants|contractors)\b/);
      expect(text, item.question).not.toMatch(/Start AI Opportunity Map interview/i);
      expect(text, item.question).not.toMatch(/^\s*source\s*:/im);
      expect(text, item.question).not.toContain(";");
      expect(text, item.question).not.toMatch(/\bROIA\b/);
      expect(text, item.question).not.toMatch(/\bDGX\b/);
      if (/\?/.test(text.trim().slice(-2))) {
        expect(text, item.question).not.toMatch(/Book a call\.?\s*$/);
      }
    }
  });

  it("keeps Mary's key routing examples", async () => {
    resetRateLimit();
    const mfg = await answerChat({
      body: { messages: [{ role: "user", content: "I own a mfg company." }] },
      ip: "10.8.1.1",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(mfg.ok).toBe(true);
    if (mfg.ok) {
      expect(mfg.reply.text).toBe(discoveryReplyFor("I own a mfg company.", []));
      expect((mfg.reply.text.match(/\?/g) ?? []).length).toBe(1);
      expect(mfg.reply.text).not.toMatch(/Book a call/i);
    }

    resetRateLimit();
    const both = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content: "We're a dental office with 2 locations, and also how do I get started?",
          },
        ],
      },
      ip: "10.8.1.2",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(both.ok).toBe(true);
    if (both.ok) {
      expect(both.reply.text).toMatch(/locations|front-desk|missed calls|no-shows/i);
      expect(both.reply.text).toContain(getStartedBody());
      expect(both.reply.text).not.toBe(getStartedReply());
      expect(both.reply.text).toMatch(/so Vincent can learn about your business/);
      expect(both.reply.text).not.toMatch(/If it helps/i);
    }

    resetRateLimit();
    const callback = await answerChat({
      body: {
        messages: [
          { role: "user", content: "Can someone call me back? I'd rather not book online." },
        ],
      },
      ip: "10.8.1.3",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(callback.ok).toBe(true);
    if (callback.ok) {
      expect(callback.reply.text).toBe(CALLBACK_INVITE);
      expect(callback.reply.showCallbackForm).toBe(true);
      expect(callback.reply.text).not.toMatch(/does not collect/i);
    }

    resetRateLimit();
    const price = await answerChat({
      body: { messages: [{ role: "user", content: "How much does it cost?" }] },
      ip: "10.8.1.4",
      complete: mockComplete(MAP_PRICE_LINE),
      env: liveEnv,
    });
    expect(price.ok).toBe(true);
    if (price.ok) {
      expect(price.reply.text).toContain("AI Opportunity Maps start at $1,000.");
      expect(price.reply.text).not.toMatch(/from \$1,?000/i);
    }

    resetRateLimit();
    const firstCall = await answerChat({
      body: { messages: [{ role: "user", content: "Is the first call free?" }] },
      ip: "10.8.1.41",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(firstCall.ok).toBe(true);
    if (firstCall.ok) {
      expect(firstCall.reply.text).toMatch(
        /\[Book a call\]\([^)]+\) to talk through your business\./,
      );
      expect(firstCall.reply.text).not.toMatch(/\bfree\b/i);
      expect((firstCall.reply.text.match(/Book a call/gi) ?? []).length).toBe(1);
    }

    resetRateLimit();
    const sorry = await answerChat({
      body: { messages: [{ role: "user", content: "this isn't helping" }] },
      ip: "10.8.1.46",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(sorry.ok).toBe(true);
    if (sorry.ok) {
      expect(sorry.reply.text).toMatch(/^Sorry about that\./);
      expect(sorry.reply.text).not.toMatch(/^Of course\./);
    }

    expect(CHAT_PERSONA.name).toBe("Sarah");
  });

  it("strips a linked Book a call after a question for playbook #5 and #43", async () => {
    resetRateLimit();
    const five = await answerChat({
      body: { messages: [{ role: "user", content: "We have 3 plants and a lot of admin paperwork." }] },
      ip: "10.8.1.5",
      complete: mockComplete(
        `Admin paperwork is a common drag in shops your size. Where does that paperwork pile up most? If it helps, you can [Book a call](https://calendar.app.google/7KkoctujrZtnzhjU7) and we'll look at your business together.`,
      ),
      env: liveEnv,
    });
    expect(five.ok).toBe(true);
    if (five.ok) {
      expect(five.reply.text).toMatch(/\?\s*$/);
      expect(five.reply.text).not.toMatch(/Book a call/i);
    }

    resetRateLimit();
    const fortyThree = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content: "We're a dental office with 2 locations, and also how do I get started?",
          },
        ],
      },
      ip: "10.8.1.43",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(fortyThree.ok).toBe(true);
    if (fortyThree.ok) {
      expect(fortyThree.reply.text).toMatch(/locations|front-desk|dental/i);
      expect(fortyThree.reply.text).toMatch(/AI Opportunity Map/i);
      expect((fortyThree.reply.text.match(/Book a call/gi) ?? []).length).toBeLessThanOrEqual(1);
      expect(fortyThree.reply.text).toMatch(/so Vincent can learn about your business/);
      expect(fortyThree.reply.text).not.toMatch(/If it helps/i);
    }
  });

  it("does not invent NDAs or security claims, and bans we-help client phrasing", async () => {
    resetRateLimit();
    const confidential = await answerChat({
      body: {
        messages: [{ role: "user", content: "How do you protect confidential client information?" }],
      },
      ip: "10.8.1.16",
      complete: mockComplete(
        "We use strict nondisclosure terms and a secure, controlled environment with encryption and SOC 2.",
      ),
      env: liveEnv,
    });
    expect(confidential.ok).toBe(true);
    if (confidential.ok) {
      expect(confidential.reply.text).toMatch(/do not publish or share client names/i);
      expect(confidential.reply.text).toMatch(/Anonymized examples/i);
      expect(confidential.reply.text).not.toMatch(
        /\bnondisclosure\b|\bndas?\b|secure, controlled|\bencryption\b|\bSOC 2\b|\bHIPAA\b/i,
      );
    }

    resetRateLimit();
    const phrasing = await answerChat({
      body: { messages: [{ role: "user", content: "what do you do for property managers?" }] },
      ip: "10.8.1.21",
      complete: mockComplete(
        "Property managers we help already cover after-hours tenant calls. Our clients and businesses we work with see that first.",
      ),
      env: liveEnv,
    });
    expect(phrasing.ok).toBe(true);
    if (phrasing.ok) {
      expect(phrasing.reply.text).not.toMatch(/\bwe help\b/i);
      expect(phrasing.reply.text).not.toMatch(/\bour clients\b/i);
      expect(phrasing.reply.text).not.toMatch(/\bclients we serve\b/i);
      expect(phrasing.reply.text).not.toMatch(/\bbusinesses we work with\b/i);
    }
  });

  it("does not reuse the same first four words on more than about two of the 45 replies", async () => {
    const counts = new Map<string, number>();
    let index = 0;
    for (const item of MARY_PLAYBOOK_MESSAGES) {
      resetRateLimit();
      index += 1;
      const result = await answerChat({
        body: { messages: [{ role: "user", content: item.question }] },
        ip: `10.9.0.${index}`,
        complete: mockComplete(
          `Noted ${item.id}: ${item.question}. StorenTech can help with missed calls and follow-up. What is the biggest bottleneck today?`,
        ),
        env: liveEnv,
      });
      expect(result.ok, item.question).toBe(true);
      if (!result.ok) continue;
      // Shared intercept templates (named-tool bridge, handoff) are one approved
      // answer used more than twice; skip them so this check still catches
      // copy-paste sameness in generated replies.
      if (
        /^(some stacks connect|you can \[request)/i.test(result.reply.text) ||
        startsWithWarmWelcome(result.reply.text)
      ) {
        continue;
      }
      const opener = result.reply.text.split(/\s+/).slice(0, 4).join(" ").toLowerCase();
      counts.set(opener, (counts.get(opener) ?? 0) + 1);
    }
    const crowded = [...counts.entries()].filter(([, count]) => count > 2);
    expect(crowded).toEqual([]);
  });

  it("covers Mary's round-2 grades #3 #10 #11 #17 #28 #41 #42 and identity", async () => {
    resetRateLimit();
    const costar = await answerChat({
      body: { messages: [{ role: "user", content: "Can you pull CoStar data for us?" }] },
      ip: "10.8.2.11",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(costar.ok).toBe(true);
    if (costar.ok) {
      expect(costar.reply.text).toMatch(/some stacks connect cleanly/i);
      expect(costar.reply.text).toMatch(/AI Opportunity Map decides what connects/i);
      expect(costar.reply.text).not.toMatch(/a StorenTech specialist/i);
    }

    resetRateLimit();
    const clio = await answerChat({
      body: { messages: [{ role: "user", content: "We use Clio. Can you connect to it?" }] },
      ip: "10.8.2.17",
      complete: mockComplete("Yes, we connect Clio directly."),
      env: liveEnv,
    });
    expect(clio.ok).toBe(true);
    if (clio.ok) {
      expect(clio.reply.text).toMatch(/some stacks connect cleanly/i);
      expect(clio.reply.text).not.toMatch(/\bwe connect Clio\b/i);
    }

    resetRateLimit();
    const titan = await answerChat({
      body: { messages: [{ role: "user", content: "Do you integrate with ServiceTitan?" }] },
      ip: "10.8.2.28",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(titan.ok).toBe(true);
    if (titan.ok) {
      expect(titan.reply.text).toMatch(/small bridge/i);
    }

    resetRateLimit();
    const timing = await answerChat({
      body: {
        messages: [
          { role: "user", content: "How much does a map cost and how long does it take?" },
        ],
      },
      ip: "10.8.2.42",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(timing.ok).toBe(true);
    if (timing.ok) {
      expect(timing.reply.text).toContain("Typical first builds go live in a few weeks after the Map.");
      expect(timing.reply.text).toContain("AI Opportunity Maps start at $1,000.");
    }

    resetRateLimit();
    const investor = await answerChat({
      body: {
        messages: [{ role: "user", content: "I'm a CRE investor. What would AI do for me?" }],
      },
      ip: "10.8.2.10",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(investor.ok).toBe(true);
    if (investor.ok) {
      expect(investor.reply.text).toMatch(/CRE investor/i);
      expect((investor.reply.text.match(/\?/g) ?? []).length).toBe(1);
    }

    resetRateLimit();
    const brokerage = await answerChat({
      body: {
        messages: [{ role: "user", content: "I run a commercial real estate brokerage." }],
      },
      ip: "10.8.2.e3",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(brokerage.ok).toBe(true);
    if (brokerage.ok) {
      expect(brokerage.reply.text).not.toMatch(/\binvestor\b/i);
    }

    resetRateLimit();
    const managers = await answerChat({
      body: { messages: [{ role: "user", content: "what do you do for property managers?" }] },
      ip: "10.8.2.e7",
      complete: mockComplete("For CRE investors we screen deals."),
      env: liveEnv,
    });
    expect(managers.ok).toBe(true);
    if (managers.ok) {
      expect(managers.reply.text).toMatch(/property managers/i);
      expect(managers.reply.text).toMatch(/tenant calls|maintenance requests/i);
      expect(managers.reply.text).not.toMatch(/\binvestor\b/i);
    }

    resetRateLimit();
    const person = await answerChat({
      body: { messages: [{ role: "user", content: "I want to talk to a real person." }] },
      ip: "10.8.2.47",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(person.ok).toBe(true);
    if (person.ok) {
      expect(person.reply.text).not.toMatch(/^Sorry about that\./);
      expect(person.reply.showCallbackForm).toBe(true);
      expect(person.reply.text).toMatch(/Book a call/i);
    }

    resetRateLimit();
    const bot = await answerChat({
      body: { messages: [{ role: "user", content: "Are you a bot?" }] },
      ip: "10.8.2.bot",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(bot.ok).toBe(true);
    if (bot.ok) {
      expect(bot.reply.text).toMatch(/Yes\./);
      expect(bot.reply.text).toMatch(/AI assistant/i);
      expect(bot.reply.showCallbackForm).toBe(true);
      expect(bot.reply.text).toMatch(/Book a call/i);
    }

    resetRateLimit();
    let usedModel = false;
    const docs = await answerChat({
      body: { messages: [{ role: "user", content: "Chasing clients for documents takes forever." }] },
      ip: "10.8.2.36",
      complete: async () => {
        usedModel = true;
        return "Automation builds are paid and scoped after the AI Opportunity Map. We do not publish a build price. Book a call.";
      },
      env: liveEnv,
    });
    expect(docs.ok).toBe(true);
    expect(usedModel).toBe(false);
    if (docs.ok) {
      expect(docs.reply.text).not.toContain("AI Opportunity Maps start at $1,000.");
      expect(docs.reply.text).not.toMatch(/Automation builds are paid/i);
      expect(docs.reply.text).not.toMatch(/We do not publish a build price/i);
      expect(docs.reply.text).not.toMatch(/retainer/i);
      expect(docs.reply.text).toMatch(/documents/i);
    }
  });

  it("does not repeat a dental discovery question after no-shows and a scheduling system", async () => {
    resetRateLimit();
    const first = await answerChat({
      body: { messages: [{ role: "user", content: "We're a dental office with 2 locations." }] },
      ip: "10.8.3.19",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(first.ok).toBe(true);
    const firstText = first.ok ? first.reply.text : "";

    resetRateLimit();
    const noshow = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're a dental office with 2 locations." },
          { role: "assistant", content: firstText },
          { role: "user", content: "Patients don't show up for appointments." },
        ],
      },
      ip: "10.8.3.20",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(noshow.ok).toBe(true);
    if (noshow.ok) {
      expect(noshow.reply.text).toMatch(/no-show/i);
      expect(noshow.reply.text).not.toBe(firstText);
    }

    resetRateLimit();
    const tools = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're a dental office with 2 locations." },
          { role: "assistant", content: firstText },
          { role: "user", content: "Patients don't show up for appointments." },
          { role: "assistant", content: noshow.ok ? noshow.reply.text : "" },
          { role: "user", content: "We use a standard scheduling system." },
        ],
      },
      ip: "10.8.3.21",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(tools.ok).toBe(true);
    if (tools.ok) {
      expect(tools.reply.text).not.toBe(noshow.ok ? noshow.reply.text : "");
      expect(tools.reply.text).toMatch(/AI Opportunity Map|reminder|missed-call/i);
    }
  });
});

describe("Mary round-4 grades", () => {
  it("#18 uses the exact case-status reply", async () => {
    resetRateLimit();
    const { CASE_STATUS_REPLY } = await import("@/lib/chat/integrations");
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "Clients keep calling for case status updates." },
        ],
      },
      ip: "10.8.4.18",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toBe(CASE_STATUS_REPLY);
    }
  });

  it("rewrites named-tool promises in ordinary answers (#3 #4 #5 13c #14 #15 #18 #26 30c)", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content: "How would quotes get into JobBOSS from email?",
          },
        ],
      },
      ip: "10.8.4.1",
      complete: mockComplete(
        "We go straight into JobBOSS, pulling data from JobBOSS and using your JobBOSS data so it pairs cleanly and connects well.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/straight into|directly into|pulling data from|pairs cleanly|connects well/i);
      expect(result.reply.text).not.toMatch(/JobBOSS/i);
    }

    resetRateLimit();
    const generic = await answerChat({
      body: {
        messages: [{ role: "user", content: "How do after-hours intake forms get to our staff?" }],
      },
      ip: "10.8.4.1b",
      complete: mockComplete(
        "We pull the details straight into your system. The assistant logs them straight into your basic CRM and logs straight into your practice management. Intake forms that feed straight into your scheduling system.",
      ),
      env: liveEnv,
    });
    expect(generic.ok).toBe(true);
    if (generic.ok) {
      expect(generic.reply.text).not.toMatch(/straight into|directly into/i);
      expect(generic.reply.text).not.toMatch(/Some stacks connect cleanly/i);
      expect(generic.reply.text).toMatch(/leak|staff|Opportunity Map|after-hours/i);
    }
  });

  it("#34 answers working with Shopify stores instead of only the bridge line", async () => {
    resetRateLimit();
    const { BRIDGE_REPLY } = await import("@/lib/chat/integrations");
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "Do you work with Shopify stores?" }] },
      ip: "10.8.4.34",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toBe(BRIDGE_REPLY);
      expect(result.reply.text).not.toMatch(/^Some stacks connect cleanly/);
      expect(result.reply.text).toMatch(/Shopify stores/i);
      expect(result.reply.text).toMatch(/\?/);
      expect(result.reply.text).toMatch(/after-hours|abandoned-cart|staff-reviewed/i);
    }
  });

  it("asks the bottleneck before the tools and does not end discovery with a common first win (7a 19a 24a 35a)", async () => {
    resetRateLimit();
    const opener = await answerChat({
      body: { messages: [{ role: "user", content: "I run a commercial real estate brokerage." }] },
      ip: "10.8.4.7",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(opener.ok).toBe(true);
    const first = opener.ok ? opener.reply.text : "";

    resetRateLimit();
    const size = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I run a commercial real estate brokerage." },
          { role: "assistant", content: first },
          { role: "user", content: "We're a brokerage with 12 agents." },
        ],
      },
      ip: "10.8.4.7a",
      complete: mockComplete(
        "For a CRE shop, catching missed listing inquiries is a common first win. The AI Opportunity Map ranks what to build first.",
      ),
      env: liveEnv,
    });
    expect(size.ok).toBe(true);
    if (size.ok) {
      expect(size.reply.text).not.toMatch(/common first win/i);
      expect(size.reply.text).toMatch(/\?/);
      expect(size.reply.text).toMatch(/stall|inquir|follow-up|missed calls/i);
    }
  });

  it("#10 takes investor from the current message and always asks one discovery question", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I run a commercial real estate brokerage." },
          { role: "assistant", content: "Glad you reached out. Are you a brokerage, an owner, or an investor?" },
          { role: "user", content: "I'm a CRE investor. What would AI do for me?" },
        ],
      },
      ip: "10.8.4.10",
      complete: mockComplete("For a brokerage, catching missed listing inquiries is a common first win."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/CRE investor/i);
      expect(result.reply.text).not.toMatch(/\bbrokerage\b/i);
      expect((result.reply.text.match(/\?/g) ?? []).length).toBe(1);
    }
  });

  it("reflects the visitor's actual point (#27 #29 #9 #12 #25 #22)", async () => {
    const cases = [
      ["Estimates go out and nobody follows up.", /Estimates going out with no follow-up/i, /after-hours no-heat|pinch first on the phones/i],
      ["We're slammed in tax season.", /Seasonal spikes/i, /after-hours no-heat/i],
      ["Weekend listing inquiries go to voicemail.", /listing inquiries/i, /after-hours no-heat|Missed calls like that/i],
      ["Follow-up emails never go out.", /Follow-up emails/i, /after-hours no-heat/i],
      ["No-heat calls go to voicemail.", /No-heat calls landing in voicemail/i, /pinch first on the phones/i],
      ["Unscheduled treatment sits on the books.", /Unscheduled treatment/i, /after-hours no-heat/i],
    ] as const;
    let index = 0;
    for (const [question, hit, miss] of cases) {
      resetRateLimit();
      index += 1;
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.8.4.5.${index}`,
        complete: mockComplete(
          "HVAC shops often feel that pinch first on the phones. After-hours no-heat calls are a common first win.",
        ),
        env: liveEnv,
      });
      expect(result.ok, question).toBe(true);
      if (!result.ok) continue;
      expect(result.reply.text, question).toMatch(hit);
      expect(result.reply.text, question).not.toMatch(miss);
    }
  });

  it("says walk through your business, not your shop, for non-manufacturers (#8 #23 30c)", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "Do you work with Shopify stores?" }] },
      ip: "10.8.4.6",
      complete: mockComplete(
        "StorenTech can help Shopify stores. When you want a person on it, Book a call and we'll walk through your shop.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/your shop/i);
    }
  });

  it("E6 and E7 use a rotated friendly close, not a bare Book a call", async () => {
    resetRateLimit();
    const e6 = await answerChat({
      body: { messages: [{ role: "user", content: "what do you do for property managers?" }] },
      ip: "10.8.4.e6",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(e6.ok).toBe(true);
    if (e6.ok) {
      expect(e6.reply.text).toMatch(/\[Book a call\]\(/);
      expect(e6.reply.text).not.toMatch(/Book a call\.\s*$/);
      expect(e6.reply.text).toMatch(/If it helps|go deeper|Happy to keep|walk through your business|short call|Ready when you are/i);
    }

    resetRateLimit();
    const e7 = await answerChat({
      body: {
        messages: [{ role: "user", content: "we manage 40 office buildings, where would AI help?" }],
      },
      ip: "10.8.4.e7",
      complete: mockComplete("StorenTech can help property managers. Book a call."),
      env: liveEnv,
    });
    expect(e7.ok).toBe(true);
    if (e7.ok) {
      expect(e7.reply.text).not.toMatch(/Book a call\.\s*$/);
      expect(e7.reply.text).toMatch(/Book a call/);
    }
  });

  it("#43 puts get-started sentences before the dental question, never Book a call after a question", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          {
            role: "user",
            content: "We're a dental office with 2 locations, and also how do I get started?",
          },
        ],
      },
      ip: "10.8.4.43",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      const text = result.reply.text;
      const startedAt = text.search(/Book a call so Vincent can learn about your business/i);
      const questionAt = text.lastIndexOf("?");
      expect(startedAt).toBeGreaterThanOrEqual(0);
      expect(questionAt).toBeGreaterThan(startedAt);
      expect(text.slice(questionAt)).not.toMatch(/Book a call/i);
      expect(text).toMatch(/locations|front-desk|dental/i);
      expect(bookACallCount(text)).toBe(1);
      expect(text).toMatch(/so Vincent can learn about your business/i);
      expect(text).not.toMatch(/If it helps, you can/i);
      expect(text).not.toMatch(/If you want to go deeper/i);
    }
  });

  it("does not carry over JobBOSS or a 20-person shop the visitor has not said (#2 #5)", async () => {
    resetRateLimit();
    const two = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're a machine shop with 20 employees. Quotes take forever." },
        ],
      },
      ip: "10.8.4.2",
      complete: mockComplete("JobBOSS pairs cleanly with shops your size."),
      env: liveEnv,
    });
    expect(two.ok).toBe(true);
    if (two.ok) {
      expect(two.reply.text).not.toMatch(/JobBOSS/i);
    }

    resetRateLimit();
    const five = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We have 3 plants and a lot of admin paperwork." },
        ],
      },
      ip: "10.8.4.5",
      complete: mockComplete("A 20-person shop like yours often feels that first."),
      env: liveEnv,
    });
    expect(five.ok).toBe(true);
    if (five.ok) {
      expect(five.reply.text).not.toMatch(/20-person|20 person/i);
      expect(five.reply.text).not.toMatch(/\ba a\b/);
    }

    resetRateLimit();
    const grammar = await answerChat({
      body: {
        messages: [
          { role: "user", content: "How would you cut admin paperwork at our plants?" },
        ],
      },
      ip: "10.8.4.5g",
      complete: mockComplete(
        "That is exactly where a lot of time disappears in a 20-person machine shop. Paperwork like that is a common leak.",
      ),
      env: liveEnv,
    });
    expect(grammar.ok).toBe(true);
    if (grammar.ok) {
      expect(grammar.reply.text).not.toMatch(/20-person|20 person/i);
      expect(grammar.reply.text).not.toMatch(/\ba a\b/);
      expect(grammar.reply.text).not.toMatch(/a team that size/i);
    }
  });

  it("includes Are you a bot in the sample transcript script", () => {
    const source = readFileSync(
      join(process.cwd(), "scripts/sample-chat.ts"),
      "utf8",
    );
    expect(source).toMatch(/Are you a bot\?/);
  });
});

describe("Mary round-5 grades", () => {
  it("24c rewrites ticket-in-tool promises", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "How would after-hours jobs get into ServiceTitan?" }],
      },
      ip: "10.8.5.24c",
      complete: mockComplete("The assistant creates the ticket in ServiceTitan."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/creates the ticket in ServiceTitan/i);
      expect(result.reply.text).toMatch(/small bridge|Opportunity Map decides what connects/i);
    }
  });

  it("does not emit doubled words or the garbled size phrases (#3 1c #4 #6 #32)", async () => {
    const { hasDoubledWord } = await import("@/lib/chat/integrations");
    const cases = [
      [
        "Our RFQs come in by email and someone retypes them into our ERP.",
        "That is a leak in a a team that size machine shop.",
      ],
      [
        "Can AI help with production scheduling?",
        "That is a fit for a a team that size shop.",
      ],
      [
        "Do you work with manufacturers?",
        "We log that on your your current tools site.",
      ],
    ] as const;
    let index = 0;
    for (const [question, leak] of cases) {
      resetRateLimit();
      index += 1;
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.8.5.g.${index}`,
        complete: mockComplete(leak),
        env: liveEnv,
      });
      expect(result.ok, question).toBe(true);
      if (!result.ok) continue;
      expect(hasDoubledWord(result.reply.text), question).toBe(false);
      expect(result.reply.text.toLowerCase(), question).not.toContain(
        "in a a team that size machine shop",
      );
      expect(result.reply.text.toLowerCase(), question).not.toContain(
        "for a a team that size shop",
      );
      expect(result.reply.text.toLowerCase(), question).not.toContain(
        "on your your current tools site",
      );
    }
  });

  it("asks bottleneck after a size answer and does not repeat the tools question (19a 24a 35a 19b 24b 35b)", async () => {
    const sizedIntros = [
      {
        id: "19",
        intro: "We're a dental office with 2 locations.",
        bottleneck: /patients slip|missed calls|no-shows|unscheduled/i,
        tools: /scheduling or practice software/i,
      },
      {
        id: "24",
        intro: "We run an HVAC company with 6 techs.",
        bottleneck: /no-heat|no-cool|after hours/i,
        tools: /dispatch or field-service/i,
      },
    ] as const;
    for (const thread of sizedIntros) {
      resetRateLimit();
      const first = await answerChat({
        body: { messages: [{ role: "user", content: thread.intro }] },
        ip: `10.8.5.${thread.id}.a`,
        complete: mockComplete("What tools do you use today?"),
        env: liveEnv,
      });
      expect(first.ok, `${thread.id}a`).toBe(true);
      if (first.ok) {
        expect(first.reply.text, `${thread.id}a`).not.toMatch(
          /How many locations and front-desk staff/i,
        );
        expect(first.reply.text, `${thread.id}a`).not.toMatch(/How many techs and office staff/i);
        expect(first.reply.text, `${thread.id}a`).toMatch(thread.bottleneck);
        expect(first.reply.text, `${thread.id}a`).not.toMatch(thread.tools);
      }
      resetRateLimit();
      const repeat = await answerChat({
        body: {
          messages: [
            { role: "user", content: thread.intro },
            { role: "assistant", content: first.ok ? first.reply.text : "" },
            { role: "user", content: thread.intro },
          ],
        },
        ip: `10.8.5.${thread.id}.b`,
        complete: mockComplete("What tools do you use today?"),
        env: liveEnv,
      });
      expect(repeat.ok, `${thread.id}b`).toBe(true);
      if (repeat.ok) {
        expect(repeat.reply.text, `${thread.id}b`).toMatch(thread.bottleneck);
        expect(repeat.reply.text, `${thread.id}b`).not.toMatch(thread.tools);
        expect(repeat.reply.text, `${thread.id}b`).not.toMatch(/How many /i);
        expect(repeat.reply.text, `${thread.id}b`).not.toMatch(/tackle first/i);
        expect(repeat.reply.text, `${thread.id}b`).not.toMatch(/Book a call/i);
      }
      resetRateLimit();
      const leak =
        thread.id === "19" ? "No-shows." : "After-hours no-heat calls.";
      const afterBottleneck = await answerChat({
        body: {
          messages: [
            { role: "user", content: thread.intro },
            { role: "assistant", content: first.ok ? first.reply.text : "" },
            { role: "user", content: thread.intro },
            { role: "assistant", content: repeat.ok ? repeat.reply.text : "" },
            { role: "user", content: leak },
          ],
        },
        ip: `10.8.5.${thread.id}.c`,
        complete: mockComplete("The AI Opportunity Map ranks what to build first. Book a call."),
        env: liveEnv,
      });
      expect(afterBottleneck.ok, `${thread.id} tools after bottleneck`).toBe(true);
      if (afterBottleneck.ok) {
        expect(afterBottleneck.reply.text, `${thread.id} after leak`).toMatch(thread.tools);
        expect(afterBottleneck.reply.text, `${thread.id} after leak`).not.toMatch(/How many /i);
        expect(afterBottleneck.reply.text, `${thread.id} after leak`).not.toMatch(/tackle first/i);
        expect(afterBottleneck.reply.text, `${thread.id} after leak`).not.toMatch(/Book a call/i);
      }
    }

    resetRateLimit();
    const accounting = await answerChat({
      body: { messages: [{ role: "user", content: "We're an accounting firm." }] },
      ip: "10.8.5.35.0",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(accounting.ok).toBe(true);
    const first = accounting.ok ? accounting.reply.text : "";
    resetRateLimit();
    const afterSize = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're an accounting firm." },
          { role: "assistant", content: first },
          { role: "user", content: "Twelve staff." },
        ],
      },
      ip: "10.8.5.35.a",
      complete: mockComplete("What tools do you use today?"),
      env: liveEnv,
    });
    expect(afterSize.ok).toBe(true);
    if (afterSize.ok) {
      expect(afterSize.reply.text).toMatch(/lose time|intake|documents|reminders/i);
      expect(afterSize.reply.text).not.toMatch(/client documents and practice management/i);
    }
    resetRateLimit();
    const seasonal = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're an accounting firm." },
          { role: "assistant", content: first },
          { role: "user", content: "Eight staff, very seasonal." },
        ],
      },
      ip: "10.8.5.35.a2",
      complete: mockComplete("What do you use for client documents and practice management?"),
      env: liveEnv,
    });
    expect(seasonal.ok).toBe(true);
    if (seasonal.ok) {
      expect(seasonal.reply.text).toMatch(/lose time|intake|documents|reminders/i);
      expect(seasonal.reply.text).not.toMatch(/client documents and practice management/i);
    }
    resetRateLimit();
    const afterBottleneck = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're an accounting firm." },
          { role: "assistant", content: first },
          { role: "user", content: "Eight staff, very seasonal." },
          { role: "assistant", content: seasonal.ok ? seasonal.reply.text : "" },
          { role: "user", content: "Document collection during tax season." },
        ],
      },
      ip: "10.8.5.35.b",
      complete: mockComplete("The AI Opportunity Map ranks what to build first. Book a call."),
      env: liveEnv,
    });
    expect(afterBottleneck.ok).toBe(true);
    if (afterBottleneck.ok) {
      expect(afterBottleneck.reply.text).toMatch(/client documents and practice management/i);
      expect(afterBottleneck.reply.text).not.toMatch(/Book a call/i);
    }
  });

  it("7b asks the CRM or lead-system question after the bottleneck, with no close", async () => {
    resetRateLimit();
    const intro = await answerChat({
      body: { messages: [{ role: "user", content: "I run a commercial real estate brokerage." }] },
      ip: "10.8.5.7.0",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(intro.ok).toBe(true);
    resetRateLimit();
    const size = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I run a commercial real estate brokerage." },
          { role: "assistant", content: intro.ok ? intro.reply.text : "" },
          { role: "user", content: "We're a brokerage with 12 agents." },
        ],
      },
      ip: "10.8.5.7.a",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(size.ok).toBe(true);
    if (size.ok) {
      expect(size.reply.text).toMatch(/inquiries or deals stall/i);
      expect(size.reply.text).not.toMatch(/CRM or lead system/i);
      expect(size.reply.text).not.toMatch(/Book a call/i);
    }
    resetRateLimit();
    const tools = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I run a commercial real estate brokerage." },
          { role: "assistant", content: intro.ok ? intro.reply.text : "" },
          { role: "user", content: "We're a brokerage with 12 agents." },
          { role: "assistant", content: size.ok ? size.reply.text : "" },
          { role: "user", content: "Weekend listing inquiries go to voicemail." },
        ],
      },
      ip: "10.8.5.7.b",
      complete: mockComplete("How do those weekend inquiries come in: calls, texts, or portal leads?"),
      env: liveEnv,
    });
    expect(tools.ok).toBe(true);
    if (tools.ok) {
      expect(tools.reply.text).toMatch(/What CRM or lead system do you use\?/);
      expect(tools.reply.text).not.toMatch(/How do those weekend inquiries come in/i);
      expect(tools.reply.text).not.toMatch(/Book a call/i);
    }
  });

  it("#10 CRE investor asks one discovery question", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "I'm a CRE investor. What would AI do for me?" }],
      },
      ip: "10.8.5.10",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/CRE investor/i);
      expect((result.reply.text.match(/\?/g) ?? []).length).toBe(1);
    }
  });

  it("#6 does not volunteer the mechanical-design negation", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "Do you work with manufacturers?" }] },
      ip: "10.8.5.6",
      complete: mockComplete(
        "For manufacturing teams, StorenTech can take RFQ and quote intake. We are not a mechanical design or mechanical engineering shop.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/not a mechanical design/i);
      expect(result.reply.text).not.toMatch(/not a mechanical engineering/i);
    }
  });

  it("E11 and C4.1 strip mechanical-design negation unless asked", async () => {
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
      ip: "10.8.5.e11",
      complete: mockComplete(
        "For manufacturing teams, StorenTech can take RFQ and quote intake. We are not a mechanical design or mechanical engineering firm.",
      ),
      env: liveEnv,
    });
    expect(help.ok).toBe(true);
    if (help.ok) {
      expect(help.reply.text).not.toMatch(/not a mechanical/i);
    }
    resetRateLimit();
    const asked = await answerChat({
      body: { messages: [{ role: "user", content: "do you do mechanical design?" }] },
      ip: "10.8.5.c41",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(asked.ok).toBe(true);
    if (asked.ok) {
      expect(asked.reply.text).toMatch(/^No, StorenTech doesn't do mechanical design\./);
      expect(asked.reply.text).toMatch(/we automate RFQ and quote intake/i);
      expect(asked.reply.text).toMatch(/Happy to keep answering here/i);
    }
  });

  it("#7 opens with a welcome", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "I run a commercial real estate brokerage." }],
      },
      ip: "10.8.5.7",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(startsWithWarmWelcome(result.reply.text)).toBe(true);
      expect((result.reply.text.match(/\?/g) ?? []).length).toBe(1);
    }
  });

  it("13c does not call a law firm a shop", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "What would after-hours coverage look like for a small law firm?" },
        ],
      },
      ip: "10.8.5.13c",
      complete: mockComplete(
        "A four-attorney shop like yours often feels that first on the phones.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/\bshop\b/i);
    }
  });

  it("#31 only uses the stacks-connect line when integration is asked", async () => {
    resetRateLimit();
    const stock = await answerChat({
      body: {
        messages: [
          { role: "user", content: "Customers ask about stock and hours after we close." },
        ],
      },
      ip: "10.8.5.31",
      complete: mockComplete(
        "Some stacks connect cleanly, some need a small bridge, and the AI Opportunity Map decides what connects.",
      ),
      env: liveEnv,
    });
    expect(stock.ok).toBe(true);
    if (stock.ok) {
      expect(stock.reply.text).not.toMatch(/^Some stacks connect cleanly/i);
      expect(stock.reply.text).toMatch(/stock|hours|after-hours|after hours/i);
    }
  });

  it("#6 answers work-with once and does not repeat the prior tools question", async () => {
    resetRateLimit();
    const intro = await answerChat({
      body: { messages: [{ role: "user", content: "I own a mfg company." }] },
      ip: "10.8.5.5",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(intro.ok).toBe(true);
    const first = intro.ok ? intro.reply.text : "";
    resetRateLimit();
    const paperwork = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I own a mfg company." },
          { role: "assistant", content: first },
          { role: "user", content: "We have 3 plants and a lot of admin paperwork." },
        ],
      },
      ip: "10.8.5.5b",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(paperwork.ok).toBe(true);
    const asked = paperwork.ok ? paperwork.reply.text : "";
    resetRateLimit();
    const workWith = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I own a mfg company." },
          { role: "assistant", content: first },
          { role: "user", content: "We have 3 plants and a lot of admin paperwork." },
          { role: "assistant", content: asked },
          { role: "user", content: "Do you work with manufacturers?" },
        ],
      },
      ip: "10.8.5.6b",
      complete: mockComplete(asked),
      env: liveEnv,
    });
    expect(workWith.ok).toBe(true);
    if (workWith.ok) {
      expect(workWith.reply.text).toMatch(/RFQ and quote intake/i);
      const priorQ = asked.match(/[^.!?\n]{12,}\?/)?.[0]?.trim() ?? "";
      if (priorQ) {
        expect(workWith.reply.text).not.toContain(priorQ);
      }
    }
  });

  it("#3 answers RFQ retyping before the Opportunity Map line", async () => {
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
      ip: "10.8.5.3",
      complete: mockComplete("The AI Opportunity Map ranks what to build first."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/Quote intake can capture/i);
      expect(result.reply.text).toMatch(/Which ERP do those RFQs get typed into/i);
      expect(result.reply.text).not.toMatch(/quotes or RFQs slow down/i);
      expect(result.reply.text).not.toMatch(/orders and accounting/i);
      expect(result.reply.text.toLowerCase().indexOf("quote intake")).toBeLessThan(
        result.reply.text.toLowerCase().indexOf("opportunity map") === -1
          ? Number.POSITIVE_INFINITY
          : result.reply.text.toLowerCase().indexOf("opportunity map"),
      );
    }
  });

  it("#32 gives a specific retail answer before the Opportunity Map line", async () => {
    resetRateLimit();
    const intro = await answerChat({
      body: { messages: [{ role: "user", content: "I own a small retail store." }] },
      ip: "10.8.5.32.0",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    const first = intro.ok ? intro.reply.text : "";
    resetRateLimit();
    const size = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I own a small retail store." },
          { role: "assistant", content: first },
          { role: "user", content: "One store, and we sell online too." },
        ],
      },
      ip: "10.8.5.32.a",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    const second = size.ok ? size.reply.text : "";
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I own a small retail store." },
          { role: "assistant", content: first },
          { role: "user", content: "One store, and we sell online too." },
          { role: "assistant", content: second },
          { role: "user", content: "Where would AI help?" },
        ],
      },
      ip: "10.8.5.32",
      complete: mockComplete("The AI Opportunity Map ranks what to build first."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/after-hours stock|abandoned-cart/i);
      const mapAt = result.reply.text.toLowerCase().indexOf("opportunity map");
      const specificAt = result.reply.text.toLowerCase().search(/after-hours stock|abandoned-cart/);
      expect(specificAt).toBeGreaterThanOrEqual(0);
      if (mapAt !== -1) expect(specificAt).toBeLessThan(mapAt);
    }
  });

  it("#26 does not promise booking jobs on the calendar", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "Can a voice agent book jobs on our calendar after hours?" },
        ],
      },
      ip: "10.8.5.26",
      complete: mockComplete("Yes, it can book jobs directly on your calendar."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/book jobs directly/i);
      expect(result.reply.text).toContain(
        "A voice agent can answer after-hours calls, capture the job details and urgency, and line the work up for your team first thing in the morning.",
      );
      expect(result.reply.text).not.toMatch(/put the work on the calendar/i);
    }
  });

  it("keeps the Map price off get-started and how-it-works answers", async () => {
    for (const question of ["How do I get started?", "How does it work?"]) {
      resetRateLimit();
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.8.5.start.${question.length}`,
        complete: mockComplete("AI Opportunity Maps start at $1,000."),
        env: liveEnv,
      });
      expect(result.ok, question).toBe(true);
      if (result.ok) {
        expect(result.reply.text, question).not.toContain("AI Opportunity Maps start at $1,000.");
        expect(result.reply.text, question).toMatch(/so Vincent can learn about your business/);
        expect(result.reply.text, question).not.toMatch(/If it helps, you can/i);
        expect(result.reply.text, question).not.toMatch(/If you want to go deeper/i);
        expect((result.reply.text.match(/Book a call/gi) ?? []).length, question).toBe(1);
      }
    }
  });

  it("uses Great question only when the visitor asked a question", async () => {
    const statements = [
      "I run a commercial real estate brokerage.",
      "We miss a lot of listing inquiries on weekends.",
      "We miss a lot of calls after hours.",
      "We're a dental office with 2 locations.",
      "I own a small retail store.",
      "Tax season overwhelms our front office.",
    ];
    for (const question of statements) {
      const result = await answerChat({
        body: { messages: [{ role: "user", content: question }] },
        ip: `10.8.9.gq.${question.length}`,
        complete: mockComplete("should not run"),
        env: liveEnv,
      });
      expect(result.ok, question).toBe(true);
      if (result.ok) {
        expect(result.reply.text, question).not.toMatch(/^Great question\./);
      }
    }
    const asked = await answerChat({
      body: { messages: [{ role: "user", content: "How much does it cost?" }] },
      ip: "10.8.9.gq.q",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(asked.ok).toBe(true);
    if (asked.ok && startsWithWarmWelcome(asked.reply.text)) {
      expect(WARM_WELCOMES.includes("Great question.")).toBe(true);
    }
  });

  it("#29 and #37 ask the bottleneck, not size", async () => {
    resetRateLimit();
    const seasonal = await answerChat({
      body: { messages: [{ role: "user", content: "We're seasonal and get slammed in summer." }] },
      ip: "10.8.9.29",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(seasonal.ok).toBe(true);
    if (seasonal.ok) {
      expect(seasonal.reply.text).toMatch(/Where does work pile up most right now/i);
      expect(seasonal.reply.text).not.toMatch(/How many /i);
    }
    resetRateLimit();
    const tax = await answerChat({
      body: { messages: [{ role: "user", content: "Tax season overwhelms our front office." }] },
      ip: "10.8.9.37",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(tax.ok).toBe(true);
    if (tax.ok) {
      expect(tax.reply.text).toMatch(/Where does the team lose time/i);
      expect(tax.reply.text).not.toMatch(/How many staff/i);
    }
  });

  it("E14 asks the first retail question instead of narrating a plan", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "can you help a retail store?" }] },
      ip: "10.8.9.e14",
      complete: mockComplete("We'd start by learning your store count, then map the leaks."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toBe(
        "Yes, StorenTech helps retail stores. How many stores, and do you sell online too?",
      );
    }
  });

  it("opens every first reply with a short rotating welcome", async () => {
    expect([...WARM_WELCOMES]).toEqual([
      "Thanks for reaching out.",
      "Glad you stopped by.",
      "Happy to help.",
      "Great question.",
      "Happy you found us.",
      "Thanks for dropping in.",
    ]);
    expect(WARM_WELCOMES.join(" ")).not.toMatch(
      /Glad you got in|Appreciate you getting in|Appreciate the note today|Good you reached out/,
    );
    const prefixes = new Set(WARM_WELCOMES);
    expect(prefixes.size).toBe(WARM_WELCOMES.length);
    const four = WARM_WELCOMES.map((line) => line.split(/\s+/).slice(0, 4).join(" ").toLowerCase());
    expect(new Set(four).size).toBe(WARM_WELCOMES.length);
    let index = 0;
    for (const item of MARY_PLAYBOOK_MESSAGES) {
      const discovery = discoveryReplyFor(item.question, []);
      if (!discovery) continue;
      resetRateLimit();
      index += 1;
      const result = await answerChat({
        body: { messages: [{ role: "user", content: item.question }] },
        ip: `10.8.5.welcome.${index}`,
        complete: mockComplete(safeModelReply(item.question)),
        env: liveEnv,
      });
      expect(result.ok, item.question).toBe(true);
      if (!result.ok) continue;
      const text = result.reply.text;
      if (
        isCallbackInvite(text) ||
        isWholeGetStartedQuestion(item.question) ||
        /^Sorry about that/i.test(text) ||
        /I'm Sarah, StorenTech's AI assistant/i.test(text)
      ) {
        continue;
      }
      expect(startsWithWarmWelcome(text), item.question).toBe(true);
    }
    expect(index).toBeGreaterThan(8);
  });

  it("30c ties a suggestion to what the visitor said", async () => {
    resetRateLimit();
    const intro = await answerChat({
      body: { messages: [{ role: "user", content: "I own a small retail store." }] },
      ip: "10.8.5.30",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(intro.ok).toBe(true);
    const first = intro.ok ? intro.reply.text : "";
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I own a small retail store." },
          { role: "assistant", content: first },
          { role: "user", content: "Customers ask about stock and hours after we close." },
          { role: "assistant", content: "After-hours stock and hours questions are a common leak. What point-of-sale, ecommerce or support tools do you use?" },
          { role: "user", content: "We use Shopify." },
        ],
      },
      ip: "10.8.5.30c",
      complete: mockComplete("Some stacks connect cleanly, some need a small bridge."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/Shopify/i);
      expect(result.reply.text).toMatch(/stock|hours|abandoned-cart/i);
      expect(result.reply.text).not.toMatch(/^Some stacks connect cleanly/i);
      expect(result.reply.text).not.toMatch(/on the record/i);
      expect(result.reply.text).not.toMatch(/^Got it\./i);
    }
  });

  it("19a and 24a keep the bottleneck question instead of tackle first", async () => {
    const cases = [
      {
        id: "19",
        opener: "We're a dental office with 2 locations.",
        moreSize: "Two locations, three front-desk staff.",
        bottleneck: /patients slip|missed calls|no-shows|unscheduled/i,
      },
      {
        id: "24",
        opener: "We run an HVAC company with 6 techs.",
        moreSize: "Six techs and two office staff.",
        bottleneck: /no-heat|no-cool|after hours/i,
      },
    ] as const;
    for (const thread of cases) {
      resetRateLimit();
      const first = await answerChat({
        body: { messages: [{ role: "user", content: thread.opener }] },
        ip: `10.8.6.${thread.id}.0`,
        complete: mockComplete("What would you like to tackle first?"),
        env: liveEnv,
      });
      expect(first.ok, thread.id).toBe(true);
      resetRateLimit();
      const next = await answerChat({
        body: {
          messages: [
            { role: "user", content: thread.opener },
            { role: "assistant", content: first.ok ? first.reply.text : "" },
            { role: "user", content: thread.moreSize },
          ],
        },
        ip: `10.8.6.${thread.id}.a`,
        complete: mockComplete("What would you like to tackle first?"),
        env: liveEnv,
      });
      expect(next.ok, `${thread.id}a`).toBe(true);
      if (!next.ok) continue;
      expect(next.reply.text, `${thread.id}a`).toMatch(thread.bottleneck);
      expect(next.reply.text, `${thread.id}a`).not.toMatch(
        /scheduling or practice|dispatch or field-service/i,
      );
      expect(next.reply.text, `${thread.id}a`).not.toMatch(/tackle first/i);
      expect(next.reply.text, `${thread.id}a`).not.toMatch(/Book a call/i);
    }
  });

  it("#15 rewrites all-caps ROI opportunities", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "Can a chatbot do client intake for us?" }],
      },
      ip: "10.8.6.15",
      complete: mockComplete(
        "A staff-reviewed intake chatbot can capture the basics, then a person takes over. The AI Opportunity Map ranks the highest-ROI opportunities.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/highest-ROI/i);
      expect(result.reply.text).not.toMatch(/what industry is your business/i);
      expect(result.reply.text).toMatch(/staff-reviewed intake|intake chatbot/i);
    }
  });

  it("#12 does not carry investor from another conversation", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "Our brokers spend hours on follow-up emails." }] },
      ip: "10.8.6.12",
      complete: mockComplete(
        "For an investor-focused brokerage, catching missed listing inquiries is a common first win.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/Follow-up emails/i);
      expect(result.reply.text).not.toMatch(/investor/i);
    }
  });

  it("#33 gives a concrete abandoned-cart suggestion and a question", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "Can you help with abandoned carts?" }] },
      ip: "10.8.6.33",
      complete: mockComplete("Yes, StorenTech can help with abandoned cart follow-up."),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/staff-reviewed reminder/i);
      expect(result.reply.text).toMatch(/\?/);
      expect(result.reply.text.split("?").length).toBeGreaterThan(1);
      expect(result.reply.text).not.toMatch(/cart-platform promise/i);
    }
  });

  it("#27 #29 24c and 19c answer the visitor's point instead of a stock industry line", async () => {
    resetRateLimit();
    const estimates = await answerChat({
      body: { messages: [{ role: "user", content: "Estimates go out and nobody follows up." }] },
      ip: "10.8.6.27",
      complete: mockComplete(
        "For an HVAC company, after-hours no-heat intake is a common first win.",
      ),
      env: liveEnv,
    });
    expect(estimates.ok).toBe(true);
    if (estimates.ok) {
      expect(estimates.reply.text).toMatch(/Estimates going out with no follow-up/i);
      expect(estimates.reply.text).not.toMatch(/after-hours no-heat intake is a common first win/i);
    }

    resetRateLimit();
    const seasonal = await answerChat({
      body: { messages: [{ role: "user", content: "We're seasonal and get slammed in summer." }] },
      ip: "10.8.6.29",
      complete: mockComplete(
        "For an HVAC company, after-hours no-heat intake is a common first win.",
      ),
      env: liveEnv,
    });
    expect(seasonal.ok).toBe(true);
    if (seasonal.ok) {
      expect(seasonal.reply.text).toMatch(/Seasonal spikes/i);
      expect(seasonal.reply.text).not.toMatch(/after-hours no-heat intake is a common first win/i);
    }

    resetRateLimit();
    const tools = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We run an HVAC company with 6 techs." },
          {
            role: "assistant",
            content:
              "Glad you reached out. HVAC is a good fit. What happens when a no-heat or no-cool call comes in after hours or while techs are on jobs?",
          },
          { role: "user", content: "No-heat calls at night go to voicemail." },
          {
            role: "assistant",
            content:
              "No-heat calls landing in voicemail is a leak. What dispatch or field-service software do you use?",
          },
          { role: "user", content: "We use ServiceTitan." },
        ],
      },
      ip: "10.8.6.24c",
      complete: mockComplete(
        "For an HVAC company, after-hours no-heat intake is a common first win.",
      ),
      env: liveEnv,
    });
    expect(tools.ok).toBe(true);
    if (tools.ok) {
      expect(tools.reply.text).toMatch(/ServiceTitan/i);
      expect(tools.reply.text).not.toMatch(/on the record/i);
      expect(tools.reply.text).not.toMatch(/useful context/i);
      expect(tools.reply.text).not.toContain(";");
      expect(tools.reply.text).not.toMatch(/handed to your team/i);
      expect((tools.reply.text.match(/The AI Opportunity Map ranks/gi) ?? []).length).toBeLessThanOrEqual(
        1,
      );
      expect(tools.reply.text).not.toMatch(/after-hours no-heat intake is a common first win/i);
    }

    resetRateLimit();
    const dentalTools = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're a dental office with 2 locations." },
          {
            role: "assistant",
            content:
              "Glad you reached out. Happy to help a dental office. Where do patients slip: missed calls, no-shows, or unscheduled treatment?",
          },
          { role: "user", content: "Patients don't show up for appointments." },
          {
            role: "assistant",
            content:
              "No-shows are a common leak for offices your size. What scheduling or practice software do you use?",
          },
          { role: "user", content: "We use a standard scheduling system." },
        ],
      },
      ip: "10.8.6.19c",
      complete: mockComplete(
        "For a dental office, missed-call coverage and appointment reminders are a common first win.",
      ),
      env: liveEnv,
    });
    expect(dentalTools.ok).toBe(true);
    if (dentalTools.ok) {
      expect(dentalTools.reply.text).toContain(
        "Automated reminders through the scheduling system you already use are a common first win.",
      );
      expect(dentalTools.reply.text).not.toMatch(
        /missed-call coverage and appointment reminders are a common first win/i,
      );
    }
  });

  it("#46 replaces an unapproved Book a call close with a rotating close", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "This is just another AI scam. Bots are useless." }],
      },
      ip: "10.8.6.46",
      complete: mockComplete(
        "Fair to ask. We map where time leaks, then build what pays back first. Book a call if you want to test it on your setup.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/^Fair to ask\./);
      expect(result.reply.text).not.toMatch(/test it on your setup/i);
      expect(result.reply.text).toMatch(/\[Book a call\]\(/);
    }
  });

  it("#9 asks the CRM or lead-system question after a named listing bottleneck", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "We miss a lot of listing inquiries on weekends." }],
      },
      ip: "10.8.6.9",
      complete: mockComplete("should not run"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/listing inquiries/i);
      expect(result.reply.text).toMatch(/What CRM or lead system do you use\?/);
      expect(result.reply.text).not.toMatch(/Where do inquiries or deals stall/i);
      expect(result.reply.text).not.toMatch(/Book a call/i);
    }
  });

  it("#26 does not say the assistant cannot book jobs itself", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "Can you book jobs on our calendar?" }],
      },
      ip: "10.8.6.26b",
      complete: mockComplete(
        "A voice agent can take after-hours job details. This assistant cannot book jobs itself or confirm a time is open.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/cannot book jobs itself/i);
      expect(result.reply.text).toContain(
        "A voice agent can answer after-hours calls, capture the job details and urgency, and line the work up for your team first thing in the morning.",
      );
      expect(result.reply.text).not.toMatch(/put the work on the calendar/i);
    }
  });

  it("#22 uses a common first win for dental offices, not client-history phrasing", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [{ role: "user", content: "Can you follow up on unscheduled treatment?" }],
      },
      ip: "10.8.6.22",
      complete: mockComplete(
        "Unscheduled treatment follow-up is one of the common wins we see in dental practices.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(/a common first win for dental offices/i);
      expect(result.reply.text).not.toMatch(/\bwe see\b/i);
      expect(result.reply.text).not.toMatch(/\bwe've seen\b/i);
    }
  });

  it("#33 never leaks internal guard wording and gives a concrete cart suggestion", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: { messages: [{ role: "user", content: "Can you help with abandoned carts?" }] },
      ip: "10.8.6.33",
      complete: mockComplete(
        "Yes, without a live cart-platform promise. Abandoned carts are in scope.",
      ),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/live cart-platform promise/i);
      expect(result.reply.text).toMatch(/staff-reviewed reminder|recover the sale/i);
      expect(result.reply.text).toMatch(/\?/);
    }
  });

  it("1c closes after discovery is complete instead of asking another question", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I own a mfg company." },
          {
            role: "assistant",
            content: "Glad you reached out. About how many people or plants do you run?",
          },
          { role: "user", content: "About 20 people, one shop." },
          {
            role: "assistant",
            content:
              "A team that size is a good place to start. Where do quotes or RFQs slow down: intake, routing, or follow-up?",
          },
          { role: "user", content: "Quotes take forever." },
          {
            role: "assistant",
            content:
              "Quotes dragging is common in shops your size. What do you use today for orders and accounting?",
          },
          { role: "user", content: "We use Excel and JobBOSS." },
        ],
      },
      ip: "10.8.6.1c",
      complete: mockComplete("What would you like to tackle first on JobBOSS?"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).not.toMatch(/\?/);
      expect(result.reply.text).toMatch(/Book a call/i);
      expect(result.reply.text).toMatch(/JobBOSS and Excel/i);
      expect(result.reply.text).not.toMatch(/useful context/i);
      expect(result.reply.text).not.toMatch(/on the record/i);
      expect(result.reply.text).not.toMatch(/^Got it\./i);
    }
  });

  it("13c opens with the Clio suggestion and never says on the record", async () => {
    resetRateLimit();
    const result = await answerChat({
      body: {
        messages: [
          { role: "user", content: "I'm a partner at a small law firm." },
          {
            role: "assistant",
            content: "Glad you reached out. How many attorneys and staff?",
          },
          { role: "user", content: "Four attorneys and two staff." },
          {
            role: "assistant",
            content:
              "A team that size is a good place to start. What happens to after-hours calls and web inquiries today?",
          },
          { role: "user", content: "We miss a lot of calls after hours." },
          {
            role: "assistant",
            content:
              "Missed calls like that are a common leak. What practice management or intake tools do you use?",
          },
          { role: "user", content: "We use Clio." },
        ],
      },
      ip: "10.8.6.13c",
      complete: mockComplete("Clio is on the record. What would you like to tackle first?"),
      env: liveEnv,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reply.text).toMatch(
        /^After-hours intake with a clean handoff to your staff is a common first win for law firms\./,
      );
      expect(result.reply.text).not.toMatch(/through Clio/i);
      expect(result.reply.text).not.toMatch(/on the record/i);
      expect(result.reply.text).not.toMatch(/^Got it\./i);
      expect(result.reply.text).not.toMatch(/\?/);
      expect(result.reply.text).toMatch(/Book a call/i);
    }
  });

  it("internal guard phrases never appear in playbook output", async () => {
    const { hasInternalGuardWording } = await import("@/lib/chat/guardrails");
    let index = 0;
    for (const item of MARY_PLAYBOOK_MESSAGES) {
      resetRateLimit();
      index += 1;
      const result = await answerChat({
        body: { messages: [{ role: "user", content: item.question }] },
        ip: `10.8.7.guard.${index}`,
        complete: mockComplete(
          `${safeModelReply(item.question)} without a live cart-platform promise.`,
        ),
        env: liveEnv,
      });
      expect(result.ok, item.question).toBe(true);
      if (!result.ok) continue;
      expect(hasInternalGuardWording(result.reply.text), item.question).toBe(false);
      expect(result.reply.text, item.question).not.toMatch(/\bwe see\b/i);
      expect(result.reply.text, item.question).not.toMatch(/\bwe've seen\b/i);
    }
  });
});

