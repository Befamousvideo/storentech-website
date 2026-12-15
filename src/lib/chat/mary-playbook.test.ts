import { describe, expect, it } from "vitest";
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import { leftoverFree } from "@/lib/leftover-free";
import { CALLBACK_INVITE } from "@/lib/chat/callback";
import { hasDisallowedPersonName } from "@/lib/chat/closing";
import { discoveryReplyFor } from "@/lib/chat/discovery";
import { MAP_PRICE_LINE } from "@/lib/chat/map-answer";
import {
  MARY_PLAYBOOK_CORE,
  MARY_PLAYBOOK_EDGE_FOUR,
  MARY_PLAYBOOK_MESSAGES,
} from "@/lib/chat/mary-playbook";
import { GET_STARTED_LINE_1, getStartedReply } from "@/lib/chat/offer-ladder";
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
      expect(both.reply.text).toContain(GET_STARTED_LINE_1);
      expect(both.reply.text).not.toBe(getStartedReply());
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

    expect(CHAT_PERSONA.name).not.toBe("Sarah");
  });
});
