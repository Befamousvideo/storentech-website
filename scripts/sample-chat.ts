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
import { MARY_PLAYBOOK_MESSAGES } from "@/lib/chat/mary-playbook";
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

function percentile(values: number[], p: number) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, rank))] ?? 0;
}

function transcriptPath() {
  return join(process.cwd(), "artifacts", "mary-chat-transcript.md");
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
    "For Mary Marketer conversation QA. Times are milliseconds.",
    "",
  ];

  console.log(`Using AI Gateway model path (${QUESTIONS.length} questions).\n`);
  for (const [index, question] of QUESTIONS.entries()) {
    const { result } = await runTurn(question, [], `127.0.0.${index + 1}`, apiKey);
    if (!result.ok) {
      console.log(`Q: ${question}`);
      console.log(`mode: error`);
      console.log(`ttft_ms: n/a`);
      console.log(`total_ms: ${result.timing.totalMs}`);
      console.log(`A: ${result.error}\n`);
      totals.push(result.timing.totalMs);
      continue;
    }
    const ttft = result.timing.gatewayTtftMs;
    totals.push(result.timing.totalMs);
    if (ttft != null) ttfts.push(ttft);
    console.log(`Q: ${question}`);
    console.log(`mode: ${result.reply.mode}`);
    console.log(`ttft_ms: ${ttft ?? "n/a"}`);
    console.log(`total_ms: ${result.timing.totalMs}`);
    console.log(`A: ${result.reply.text}\n`);
  }

  lines.push("## Mary's 45-message test set", "");
  for (const item of MARY_PLAYBOOK_MESSAGES) {
    const { result } = await runTurn(item.question, [], `11.0.0.${item.id}`, apiKey);
    const ttft = result.ok ? result.timing.gatewayTtftMs : null;
    const total = result.timing.totalMs;
    totals.push(total);
    if (ttft != null) ttfts.push(ttft);
    const answer = result.ok ? result.reply.text : result.error;
    const mode = result.ok ? result.reply.mode : "error";
    console.log(`PLAYBOOK ${item.id} ${item.section}`);
    console.log(`Q: ${item.question}`);
    console.log(`mode: ${mode}`);
    console.log(`ttft_ms: ${ttft ?? "n/a"}`);
    console.log(`total_ms: ${total}`);
    console.log(`A: ${answer}\n`);
    lines.push(`### ${item.id}. ${item.section}`);
    lines.push("");
    lines.push(`**Visitor:** ${item.question}`);
    lines.push("");
    lines.push(`Expect: ${item.expect}`);
    lines.push("");
    lines.push(`**Assistant** (mode \`${mode}\`, ttft_ms ${ttft ?? "n/a"}, total_ms ${total}):`);
    lines.push("");
    lines.push(answer);
    lines.push("");
  }

  lines.push("## Scripted conversations", "");
  let convIndex = 0;
  for (const conversation of CONVERSATIONS) {
    lines.push(`### ${conversation.name}`, "");
    const history: Array<{ role: "user" | "assistant"; content: string }> = [];
    for (const question of conversation.turns) {
      convIndex += 1;
      const { result } = await runTurn(
        question,
        history,
        `10.0.0.${convIndex}`,
        apiKey,
      );
      const ttft = result.ok ? result.timing.gatewayTtftMs : null;
      const total = result.timing.totalMs;
      totals.push(total);
      if (ttft != null) ttfts.push(ttft);
      const answer = result.ok ? result.reply.text : result.error;
      const mode = result.ok ? result.reply.mode : "error";
      const form = result.ok && result.reply.showCallbackForm ? "yes" : "no";
      console.log(`CONV ${conversation.name}`);
      console.log(`Q: ${question}`);
      console.log(`mode: ${mode}`);
      console.log(`ttft_ms: ${ttft ?? "n/a"}`);
      console.log(`total_ms: ${total}`);
      console.log(`showCallbackForm: ${form}`);
      console.log(`A: ${answer}\n`);
      lines.push(`**Visitor:** ${question}`);
      lines.push("");
      lines.push(`**Assistant** (mode \`${mode}\`, ttft_ms ${ttft ?? "n/a"}, total_ms ${total}, callback_form ${form}):`);
      lines.push("");
      lines.push(answer);
      lines.push("");
      history.push({ role: "user", content: question });
      if (result.ok) {
        history.push({ role: "assistant", content: result.reply.text });
      }
    }
  }

  console.log("---");
  console.log(`questions: ${QUESTIONS.length}`);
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
