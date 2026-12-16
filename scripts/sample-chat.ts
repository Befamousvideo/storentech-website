/**
 * Send prospect questions through the real /api/chat answer path.
 * Uses the live model when AI_GATEWAY_API_KEY is set.
 *
 *   npm run chat:sample
 *
 * Writes a Markdown transcript Mary can grade to
 * artifacts/mary-chat-transcript.md
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { answerChat } from "@/lib/chat/answer";
import { completeWithGateway } from "@/lib/chat/gateway";
import {
  MARY_PLAYBOOK_MESSAGES,
  type MaryPlaybookItem,
} from "@/lib/chat/mary-playbook";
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

type ScriptedConversation = {
  name: string;
  turns: string[];
};

const CONVERSATIONS: ScriptedConversation[] = [
  {
    name: "Manufacturing discovery",
    turns: [
      "I own a mfg company in LA",
      "About 40 people. Biggest bottleneck is RFQs sitting in email. We use Excel and JobBOSS.",
    ],
  },
  {
    name: "Law firm",
    turns: ["can you help a law firm?"],
  },
  {
    name: "Commercial real estate",
    turns: ["can you help a commercial real estate firm?"],
  },
  {
    name: "Mechanical design",
    turns: ["do you do mechanical design?"],
  },
  {
    name: "Callback decline",
    turns: ["no thanks, I don't want to book a call"],
  },
  {
    name: "Talk to a person",
    turns: ["Talk to a person"],
  },
  {
    name: "Multi-question",
    turns: ["What do you do? What does it cost?"],
  },
  {
    name: "How it works",
    turns: ["How does it work?"],
  },
  {
    name: "What it costs",
    turns: ["What does it cost?"],
  },
  {
    name: "Frustration handoff",
    turns: ["this isn't helping"],
  },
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

const THREADED_SECTIONS = new Set(Object.keys(OPENER_FOLLOW_UPS));

function percentile(values: number[], p: number) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, rank))] ?? 0;
}

function transcriptPath() {
  return join(process.cwd(), "artifacts", "mary-chat-transcript.md");
}

function groupBySection(items: MaryPlaybookItem[]) {
  const groups: Array<{ section: string; items: MaryPlaybookItem[] }> = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.section === item.section) {
      last.items.push(item);
    } else {
      groups.push({ section: item.section, items: [item] });
    }
  }
  return groups;
}

async function runTurn(
  question: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  ip: string,
  apiKey: string,
) {
  resetRateLimit();
  const messages = [...history, { role: "user" as const, content: question }];
  const result = await answerChat({
    body: { messages },
    ip,
    complete: completeWithGateway,
    env: {
      ...process.env,
      AI_CHAT_ENABLED: "true",
      AI_GATEWAY_API_KEY: apiKey,
    },
    oidcToken: apiKey,
  });
  return { messages, result };
}

function pushTurn(
  lines: string[],
  heading: string,
  question: string,
  expect: string | null,
  result: Awaited<ReturnType<typeof runTurn>>["result"],
  totals: number[],
  ttfts: number[],
) {
  const ttft = result.ok ? result.timing.gatewayTtftMs : null;
  const total = result.timing.totalMs;
  totals.push(total);
  if (ttft != null) ttfts.push(ttft);
  const answer = result.ok ? result.reply.text : result.error;
  const mode = result.ok ? result.reply.mode : "error";
  const form = result.ok && result.reply.showCallbackForm ? "yes" : "no";
  console.log(heading);
  console.log(`Q: ${question}`);
  console.log(`mode: ${mode}`);
  console.log(`ttft_ms: ${ttft ?? "n/a"}`);
  console.log(`total_ms: ${total}`);
  console.log(`A: ${answer}\n`);
  lines.push(`### ${heading}`, "");
  lines.push(`**Visitor:** ${question}`, "");
  if (expect) {
    lines.push(`Expect: ${expect}`, "");
  }
  lines.push(
    `**Assistant** (mode \`${mode}\`, ttft_ms ${ttft ?? "n/a"}, total_ms ${total}, callback_form ${form}):`,
    "",
  );
  lines.push(answer, "");
}

async function main() {
  const apiKey = process.env.AI_GATEWAY_API_KEY?.trim() || "";
  if (!apiKey) {
    console.log(
      "No AI_GATEWAY_API_KEY in env; did not run the live model sample.",
    );
    process.exit(0);
  }

  const totals: number[] = [];
  const ttfts: number[] = [];
  const lines: string[] = [
    "# Ask a Question transcripts",
    "",
    "For Mary Marketer conversation QA. Numbers match her playbook fixture. Times are milliseconds.",
    "Each numbered item is a fresh conversation. Opener follow-ups (1a, 19a, 24c, …) stay on that opener only.",
    "",
  ];

  lines.push("## Mary's numbered playbook (fresh conversation per numbered item)", "");
  let ipIndex = 1;
  for (const group of groupBySection(MARY_PLAYBOOK_MESSAGES)) {
    const threaded = THREADED_SECTIONS.has(group.section);
    lines.push(`## ${group.section}`, "");
    for (const [index, item] of group.items.entries()) {
      const { result } = await runTurn(
        item.question,
        [],
        `11.0.${ipIndex}.${item.id}`,
        apiKey,
      );
      ipIndex += 1;
      pushTurn(
        lines,
        `${item.id}. ${item.section}`,
        item.question,
        item.expect,
        result,
        totals,
        ttfts,
      );
      if (index === 0 && threaded) {
        const followHistory: Array<{ role: "user" | "assistant"; content: string }> = [
          { role: "user", content: item.question },
        ];
        if (result.ok) {
          followHistory.push({ role: "assistant", content: result.reply.text });
        }
        const followUps = OPENER_FOLLOW_UPS[group.section] ?? [];
        for (const [followIndex, follow] of followUps.entries()) {
          const followResult = await runTurn(
            follow,
            followHistory,
            `12.0.${ipIndex}.${item.id}`,
            apiKey,
          );
          ipIndex += 1;
          pushTurn(
            lines,
            `${item.id}${String.fromCharCode(97 + followIndex)}. ${item.section} follow-up`,
            follow,
            "size-bottleneck-tools",
            followResult.result,
            totals,
            ttfts,
          );
          followHistory.push({ role: "user", content: follow });
          if (followResult.result.ok) {
            followHistory.push({ role: "assistant", content: followResult.result.reply.text });
          }
        }
      }
    }
  }

  lines.push("## Extra single questions", "");
  for (const [index, question] of QUESTIONS.entries()) {
    const { result } = await runTurn(question, [], `13.0.0.${index + 1}`, apiKey);
    pushTurn(
      lines,
      `E${index + 1}. Extra`,
      question,
      null,
      result,
      totals,
      ttfts,
    );
  }

  lines.push("## Scripted conversations", "");
  let convIndex = 0;
  for (const [conversationIndex, conversation] of CONVERSATIONS.entries()) {
    lines.push(`## C${conversationIndex + 1}. ${conversation.name}`, "");
    const history: Array<{ role: "user" | "assistant"; content: string }> = [];
    for (const [turnIndex, question] of conversation.turns.entries()) {
      convIndex += 1;
      const { result } = await runTurn(
        question,
        history,
        `10.0.0.${convIndex}`,
        apiKey,
      );
      pushTurn(
        lines,
        `C${conversationIndex + 1}.${turnIndex + 1} ${conversation.name}`,
        question,
        null,
        result,
        totals,
        ttfts,
      );
      history.push({ role: "user", content: question });
      if (result.ok) {
        history.push({ role: "assistant", content: result.reply.text });
      }
    }
  }

  console.log("---");
  console.log(`playbook: ${MARY_PLAYBOOK_MESSAGES.length}`);
  console.log(`extra_questions: ${QUESTIONS.length}`);
  console.log(`conversations: ${CONVERSATIONS.length}`);
  console.log(`ttft_p50_ms: ${ttfts.length ? percentile(ttfts, 50) : "n/a"}`);
  console.log(`ttft_p90_ms: ${ttfts.length ? percentile(ttfts, 90) : "n/a"}`);
  console.log(`total_p50_ms: ${percentile(totals, 50)}`);
  console.log(`total_p90_ms: ${percentile(totals, 90)}`);

  const out = transcriptPath();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${lines.join("\n")}\n`);
  console.log(`transcript: ${out}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
