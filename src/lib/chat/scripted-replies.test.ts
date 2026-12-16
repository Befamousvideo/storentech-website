import { describe, expect, it } from "vitest";
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import { BOOK_A_CALL_MARKDOWN } from "@/lib/chat/closing";
import { WARM_WELCOMES } from "@/lib/chat/discovery";
import { polishReplySentences } from "@/lib/chat/sentences";
import { resetRateLimit } from "@/lib/rate-limit";
import {
  ACCOUNTING_TOOLS_CLOSE_BODY,
  CHASING_DOCUMENTS_BODY,
  CRE_FIRM_HELP_BODY,
  CRE_INVESTOR_ANALYSIS_BODY,
  DEALS_AND_ACQUISITIONS_BODY,
  DEALS_SLASH_ACQUISITIONS_BODY,
  DENTAL_OFFICE_WHAT_WOULD_BODY,
  DENTISTS_BODY,
  HOW_MUCH_COST_BODY,
  LAW_FIRM_HELP_BODY,
  MANUFACTURING_ENGINEERING_BODY,
  PRODUCTION_SCHEDULING_BODY,
  SCRIPTED_REPLY_BODIES,
  TAX_ADVICE_BODY,
  TENANT_MAINTENANCE_BODY,
  VOICE_43_BODY,
  WEATHER_BODY,
  isHowMuchDoesItCostQuestion,
  scriptedReplyFor,
  scriptedVoiceReplyFor,
} from "@/lib/chat/scripted-replies";
import { filterDisplayedVoiceTranscript } from "@/lib/voice-chat/filter";

const liveEnv = {
  AI_CHAT_ENABLED: "true",
  VERCEL_ENV: "preview",
  AI_GATEWAY_API_KEY: "test-key",
};

function mockComplete(reply: string): ChatComplete {
  return async () => reply;
}

function stripWelcome(text: string) {
  const welcomes = [...WARM_WELCOMES].sort((a, b) => b.length - a.length);
  let next = text.trim();
  let changed = true;
  while (changed) {
    changed = false;
    for (const line of welcomes) {
      if (next.startsWith(line)) {
        next = next.slice(line.length).trim();
        changed = true;
        break;
      }
    }
  }
  return next;
}

async function ask(question: string, ip: string) {
  resetRateLimit();
  let usedModel = false;
  const result = await answerChat({
    body: { messages: [{ role: "user", content: question }] },
    ip,
    complete: async () => {
      usedModel = true;
      return "MODEL_SHOULD_NOT_RUN";
    },
    env: liveEnv,
  });
  return { result, usedModel };
}

describe("scripted round-10 replies", () => {
  it("maps each visitor message to its own approved body", async () => {
    const cases: Array<[string, string]> = [
      ["Can AI help with production scheduling?", PRODUCTION_SCHEDULING_BODY],
      ["Can you analyze deals and acquisitions?", DEALS_AND_ACQUISITIONS_BODY],
      ["Do you work with dentists?", DENTISTS_BODY],
      ["Chasing clients for documents takes forever.", CHASING_DOCUMENTS_BODY],
      ["Can AI give tax advice to our clients?", TAX_ADVICE_BODY],
      ["What's the weather in Irvine tomorrow?", WEATHER_BODY],
      ["can you help a commercial real estate firm?", CRE_FIRM_HELP_BODY],
      ["Can you analyze deals/acquisitions?", DEALS_SLASH_ACQUISITIONS_BODY],
      ["I'm a CRE investor. Can you help with buy and sell analysis?", CRE_INVESTOR_ANALYSIS_BODY],
      ["can you handle tenant maintenance requests?", TENANT_MAINTENANCE_BODY],
      ["can you help a law firm?", LAW_FIRM_HELP_BODY],
      ["we're a manufacturing engineering team, can AI help us?", MANUFACTURING_ENGINEERING_BODY],
      ["what would you do for a dental office?", DENTAL_OFFICE_WHAT_WOULD_BODY],
    ];
    for (const [index, [question, body]] of cases.entries()) {
      const { result, usedModel } = await ask(question, `10.20.0.${index + 1}`);
      expect(result.ok, question).toBe(true);
      expect(usedModel, question).toBe(false);
      if (!result.ok) continue;
      expect(stripWelcome(result.reply.text), question).toBe(body);
      expect(result.reply.text, question).not.toContain(";");
      expect(polishReplySentences(result.reply.text), question).toBe(result.reply.text);
    }
  });

  it("does not share the CRE firm blurb with the investor ask", () => {
    const firm = scriptedReplyFor("can you help a commercial real estate firm?");
    const investor = scriptedReplyFor(
      "I'm a CRE investor. Can you help with buy and sell analysis?",
    );
    expect(firm?.key).toBe("E2");
    expect(investor?.key).toBe("E5");
    expect(firm?.body).not.toBe(investor?.body);
    expect(investor?.body).toMatch(/commercial real estate investors/);
    expect(investor?.body).not.toMatch(/commercial real estate firms/);
  });

  it("keeps slash vs and deal-analysis copy distinct", () => {
    const andForm = scriptedReplyFor("Can you analyze deals and acquisitions?");
    const slashForm = scriptedReplyFor("Can you analyze deals/acquisitions?");
    expect(andForm?.key).toBe("8");
    expect(slashForm?.key).toBe("E4");
    expect(andForm?.body).not.toBe(slashForm?.body);
  });

  it("does not treat manufacturer work-with or CRE investor what-would as these keys", () => {
    expect(scriptedReplyFor("Do you work with manufacturers?")).toBeNull();
    expect(scriptedReplyFor("I'm a CRE investor. What would AI do for me?")).toBeNull();
    expect(scriptedReplyFor("What's the best laptop for video editing?")).toBeNull();
    expect(scriptedReplyFor("What do you do? What does it cost?")).toBeNull();
  });

  it("scripts how much and what does it cost with the Map price and a rotated close", async () => {
    expect(isHowMuchDoesItCostQuestion("How much does it cost?")).toBe(true);
    expect(isHowMuchDoesItCostQuestion("how much does it cost")).toBe(true);
    expect(isHowMuchDoesItCostQuestion("What does it cost?")).toBe(true);
    expect(isHowMuchDoesItCostQuestion("What do you do? What does it cost?")).toBe(false);

    for (const [index, question] of ["How much does it cost?", "What does it cost?"].entries()) {
      const asked = await ask(question, `10.20.1.${index + 1}`);
      expect(asked.usedModel, question).toBe(false);
      expect(asked.result.ok, question).toBe(true);
      if (!asked.result.ok) continue;
      expect(asked.result.reply.text.startsWith(HOW_MUCH_COST_BODY), question).toBe(true);
      expect(asked.result.reply.text, question).toContain(BOOK_A_CALL_MARKDOWN);
      expect(asked.result.reply.text, question).not.toContain(";");
    }
  });

  it("keeps #36 for a fresh chasing-documents ask and 35b/35c for a live accounting thread", async () => {
    const fresh = await ask("Chasing clients for documents takes forever.", "10.20.2.1");
    expect(fresh.usedModel).toBe(false);
    expect(fresh.result.ok).toBe(true);
    if (fresh.result.ok) {
      expect(stripWelcome(fresh.result.reply.text)).toBe(CHASING_DOCUMENTS_BODY);
    }

    resetRateLimit();
    let usedModel = false;
    const follow = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're an accounting firm." },
          { role: "assistant", content: "How many staff?" },
          { role: "user", content: "Eight staff, very seasonal." },
          {
            role: "assistant",
            content: "Where does the team lose time: intake, chasing documents, or reminders?",
          },
          { role: "user", content: "Chasing clients for documents takes forever." },
        ],
      },
      ip: "10.20.2.2",
      complete: async () => {
        usedModel = true;
        return "MODEL_SHOULD_NOT_RUN";
      },
      env: liveEnv,
    });
    expect(follow.ok).toBe(true);
    expect(usedModel).toBe(false);
    if (follow.ok) {
      expect(stripWelcome(follow.reply.text)).toBe(
        "Chasing documents is a common crunch for firms your size. What do you use for client documents and practice management?",
      );
      expect(follow.reply.text).not.toBe(CHASING_DOCUMENTS_BODY);
    }

    resetRateLimit();
    usedModel = false;
    const tools = await answerChat({
      body: {
        messages: [
          { role: "user", content: "We're an accounting firm." },
          { role: "assistant", content: "How many staff?" },
          { role: "user", content: "Chasing clients for documents takes forever." },
          {
            role: "assistant",
            content:
              "Chasing documents is a common crunch for firms your size. What do you use for client documents and practice management?",
          },
          { role: "user", content: "We use a practice portal and email." },
        ],
      },
      ip: "10.20.2.3",
      complete: async () => {
        usedModel = true;
        return "MODEL_SHOULD_NOT_RUN";
      },
      env: liveEnv,
    });
    expect(tools.ok).toBe(true);
    expect(usedModel).toBe(false);
    if (tools.ok) {
      expect(stripWelcome(tools.reply.text).startsWith(ACCOUNTING_TOOLS_CLOSE_BODY)).toBe(true);
      expect(tools.reply.text).toContain(BOOK_A_CALL_MARKDOWN);
    }
  });

  it("pins voice #43 through the voice post-filter", () => {
    const question = "We're a dental office with 2 locations, and also how do I get started?";
    expect(VOICE_43_BODY).toBe(
      "Book a call so Vincent can learn about your business. Next is an AI Opportunity Map. Then we build the automations that pay back first, scoped from the Map. For your dental office, are missed calls or unscheduled treatments a bigger issue?",
    );
    expect(scriptedVoiceReplyFor(question)).toBe(VOICE_43_BODY);
    expect(
      filterDisplayedVoiceTranscript(
        "For your dental office, are missed calls or unscheduled treatments a bigger challenge?",
        question,
      ),
    ).toBe(VOICE_43_BODY);
  });

  it("does not split approved bodies on semicolons they do not contain", () => {
    for (const [key, body] of Object.entries(SCRIPTED_REPLY_BODIES)) {
      expect(body, key).not.toContain(";");
      expect(polishReplySentences(body), key).toBe(body);
    }
  });
});
