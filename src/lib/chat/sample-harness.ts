/**
 * Deterministic chat:sample harness. Same questions as scripts/sample-chat.ts,
 * answered through answerChat with a canned model so discovery stays hermetic.
 */
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import {
  MARY_PLAYBOOK_MESSAGES,
  type MaryPlaybookItem,
} from "@/lib/chat/mary-playbook";
import { MAP_PRICE_LINE } from "@/lib/chat/map-answer";
import { resetRateLimit } from "@/lib/rate-limit";

const QUESTIONS = [
  "What other services do you provide?",
  "can you help a commercial real estate firm?",
  "Where would AI help a CRE brokerage?",
  "Can you analyze deals/acquisitions?",
  "I'm a CRE investor. Can you help with buy and sell analysis?",
  "what do you do for property managers?",
  "we manage 40 office buildings, where would AI help?",
  "can you handle tenant maintenance requests?",
  "can you help a law firm?",
  "we're a manufacturing engineering team, can AI help us?",
  "do you do mechanical design?",
  "what would you do for a dental office?",
  "we run an HVAC company, where would AI help?",
  "can you help a retail store?",
  "we are an accounting firm, what can you automate?",
  "Are you a bot?",
  "how much does it cost",
  "how do I get started",
];

type ScriptedConversation = { name: string; turns: string[] };

const CONVERSATIONS: ScriptedConversation[] = [
  {
    name: "Manufacturing discovery",
    turns: [
      "I own a mfg company in LA",
      "About 40 people. Biggest bottleneck is RFQs sitting in email. We use Excel and JobBOSS.",
    ],
  },
  { name: "Law firm", turns: ["can you help a law firm?"] },
  { name: "Commercial real estate", turns: ["can you help a commercial real estate firm?"] },
  { name: "Mechanical design", turns: ["do you do mechanical design?"] },
  { name: "Callback decline", turns: ["no thanks, I don't want to book a call"] },
  { name: "Talk to a person", turns: ["Talk to a person"] },
  { name: "Multi-question", turns: ["What do you do? What does it cost?"] },
  { name: "How it works", turns: ["How does it work?"] },
  { name: "What it costs", turns: ["What does it cost?"] },
  { name: "Frustration handoff", turns: ["this isn't helping"] },
];

const OPENER_FOLLOW_UPS: Record<string, string[]> = {
  Manufacturing: [
    "About 20 people, one shop.",
    "Quotes take forever.",
    "We use Excel and JobBOSS.",
  ],
  "Commercial real estate": [
    "We're a brokerage with 12 agents.",
    "Weekend listing inquiries go to voicemail.",
    "We use a basic CRM and email.",
  ],
  Law: [
    "Four attorneys and two staff.",
    "We miss a lot of calls after hours.",
    "We use Clio.",
  ],
  Dental: [
    "Two locations, three front-desk staff.",
    "Patients don't show up for appointments.",
    "We use a standard scheduling system.",
  ],
  HVAC: [
    "Six techs and two office staff.",
    "No-heat calls at night go to voicemail.",
    "We use ServiceTitan.",
  ],
  Retail: [
    "One store, and we sell online too.",
    "Customers ask about stock after we close.",
    "We use Shopify.",
  ],
  Accounting: [
    "Eight staff, very seasonal.",
    "Chasing clients for documents takes forever.",
    "We use a practice portal and email.",
  ],
};

const liveEnv = {
  AI_CHAT_ENABLED: "true",
  VERCEL_ENV: "preview",
  AI_GATEWAY_API_KEY: "test-key",
};

function mockComplete(question: string): ChatComplete {
  return async () => {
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
  };
}

function groupBySection(items: MaryPlaybookItem[]) {
  const groups: Array<{ section: string; items: MaryPlaybookItem[] }> = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.section === item.section) last.items.push(item);
    else groups.push({ section: item.section, items: [item] });
  }
  return groups;
}

async function runTurn(
  question: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  ip: string,
) {
  resetRateLimit();
  let usedModel = false;
  const complete = mockComplete(question);
  const result = await answerChat({
    body: { messages: [...history, { role: "user" as const, content: question }] },
    ip,
    complete: async (input) => {
      usedModel = true;
      return complete(input);
    },
    env: liveEnv,
  });
  const reply = result.ok ? result.reply.text : `ERROR: ${result.error}`;
  return { reply, ok: result.ok, usedModel };
}

export type HarnessReply = {
  key: string;
  question: string;
  reply: string;
  usedModel: boolean;
};

export async function collectChatSampleReplies() {
  const rows: HarnessReply[] = [];
  let ipIndex = 1;

  for (const group of groupBySection(MARY_PLAYBOOK_MESSAGES)) {
    const threaded = Object.prototype.hasOwnProperty.call(OPENER_FOLLOW_UPS, group.section);
    for (const [index, item] of group.items.entries()) {
      const first = await runTurn(item.question, [], `11.0.${ipIndex}.${item.id}`);
      ipIndex += 1;
      rows.push({
        key: String(item.id),
        question: item.question,
        reply: first.reply,
        usedModel: first.usedModel,
      });
      if (index === 0 && threaded) {
        const followHistory: Array<{ role: "user" | "assistant"; content: string }> = [
          { role: "user", content: item.question },
        ];
        if (first.ok) followHistory.push({ role: "assistant", content: first.reply });
        const followUps = OPENER_FOLLOW_UPS[group.section] ?? [];
        for (const [followIndex, follow] of followUps.entries()) {
          const followResult = await runTurn(follow, followHistory, `12.0.${ipIndex}.${item.id}`);
          ipIndex += 1;
          const letter = String.fromCharCode(97 + followIndex);
          rows.push({
            key: `${item.id}${letter}`,
            question: follow,
            reply: followResult.reply,
            usedModel: followResult.usedModel,
          });
          followHistory.push({ role: "user", content: follow });
          if (followResult.ok) {
            followHistory.push({ role: "assistant", content: followResult.reply });
          }
        }
      }
    }
  }

  for (const [index, question] of QUESTIONS.entries()) {
    const result = await runTurn(question, [], `13.0.0.${index + 1}`);
    rows.push({
      key: `E${index + 1}`,
      question,
      reply: result.reply,
      usedModel: result.usedModel,
    });
  }

  let convIndex = 0;
  for (const [conversationIndex, conversation] of CONVERSATIONS.entries()) {
    const history: Array<{ role: "user" | "assistant"; content: string }> = [];
    for (const [turnIndex, question] of conversation.turns.entries()) {
      convIndex += 1;
      const result = await runTurn(question, history, `10.0.0.${convIndex}`);
      rows.push({
        key: `C${conversationIndex + 1}.${turnIndex + 1}`,
        question,
        reply: result.reply,
        usedModel: result.usedModel,
      });
      history.push({ role: "user", content: question });
      if (result.ok) history.push({ role: "assistant", content: result.reply });
    }
  }

  return rows;
}
