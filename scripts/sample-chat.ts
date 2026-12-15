/**
 * Send prospect questions through the real /api/chat answer path.
 * Uses the live model when AI_GATEWAY_API_KEY is set.
 *
 *   npm run chat:sample
 */
import { answerChat } from "@/lib/chat/answer";
import { completeWithGateway } from "@/lib/chat/gateway";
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
  "what would you do for a dental office?",
  "we run an HVAC company, where would AI help?",
  "can you help a retail store?",
  "we are an accounting firm, what can you automate?",
  "how much does it cost",
  "how do I get started",
];

async function main() {
  const apiKey = process.env.AI_GATEWAY_API_KEY?.trim() || "";
  if (!apiKey) {
    console.log(
      "No AI_GATEWAY_API_KEY in env; did not run the live model sample.",
    );
    process.exit(0);
  }

  console.log(`Using AI Gateway model path (${QUESTIONS.length} questions).\n`);
  for (const [index, question] of QUESTIONS.entries()) {
    resetRateLimit();
    const result = await answerChat({
      body: { messages: [{ role: "user", content: question }] },
      ip: `127.0.0.${index + 1}`,
      complete: completeWithGateway,
      env: {
        ...process.env,
        AI_CHAT_ENABLED: "true",
        AI_GATEWAY_API_KEY: apiKey,
      },
      oidcToken: apiKey,
    });
    if (!result.ok) {
      console.log(`Q: ${question}`);
      console.log(`mode: error`);
      console.log(`A: ${result.error}\n`);
      continue;
    }
    console.log(`Q: ${question}`);
    console.log(`mode: ${result.reply.mode}`);
    console.log(`A: ${result.reply.text}\n`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
