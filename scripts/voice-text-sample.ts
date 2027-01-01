/**
 * Run Mary's playbook questions through the same voice prompt, model, and
 * post-filter as the transient website assistant.
 *
 *   npm run voice:text-sample
 *
 * Uses AI_GATEWAY_API_KEY (openai/gpt-4o via Vercel AI Gateway) or
 * OPENROUTER_API_KEY. Writes artifacts/mary-voice-text-transcript.md.
 * Typed chat still uses the Ask a Question gateway model; this script does not.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createGateway, streamText } from "ai";
import { MARY_PLAYBOOK_MESSAGES } from "@/lib/chat/mary-playbook";
import { VOICE_CHAT_INSTRUCTIONS } from "@/lib/voice-chat/prompt";
import {
  filterDisplayedVoiceTranscript,
  filterSpokenVoiceReply,
} from "@/lib/voice-chat/filter";

const SAMPLE_IDS = [1, 3, 7, 10, 12, 19, 24, 27, 29, 32, 33, 35, 40, 43, 46];

const VOICE_MAX_OUTPUT_TOKENS = 200;

function voiceModelId() {
  const raw = process.env.VAPI_WEBSITE_MODEL?.trim() || "gpt-4o";
  return raw.includes("/") ? raw : `openai/${raw}`;
}

function transcriptPath() {
  return join(process.cwd(), "artifacts", "mary-voice-text-transcript.md");
}

async function completeOpenRouter(
  apiKey: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: voiceModelId(),
      temperature: 0,
      seed: 3896,
      max_tokens: VOICE_MAX_OUTPUT_TOKENS,
      messages: [
        { role: "system", content: VOICE_CHAT_INSTRUCTIONS },
        ...messages,
      ],
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`OpenRouter ${response.status}: ${detail.slice(0, 200)}`);
  }
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return payload.choices?.[0]?.message?.content?.trim() ?? "";
}

async function completeGateway(
  apiKey: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
) {
  const result = streamText({
    model: createGateway({ apiKey })(voiceModelId()),
    instructions: VOICE_CHAT_INSTRUCTIONS,
    messages,
    maxOutputTokens: VOICE_MAX_OUTPUT_TOKENS,
    temperature: 0,
    seed: 3896,
    maxRetries: 0,
  });
  let text = "";
  for await (const delta of result.textStream) {
    if (delta) text += delta;
  }
  return text.trim();
}

async function completeVoice(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
) {
  const gatewayKey = process.env.AI_GATEWAY_API_KEY?.trim() || "";
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim() || "";
  if (gatewayKey) return completeGateway(gatewayKey, messages);
  if (openRouterKey) return completeOpenRouter(openRouterKey, messages);
  return null;
}

async function main() {
  const items = MARY_PLAYBOOK_MESSAGES.filter((item) => SAMPLE_IDS.includes(item.id));
  const gatewayKey = process.env.AI_GATEWAY_API_KEY?.trim() || "";
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim() || "";
  if (!gatewayKey && !openRouterKey) {
    console.log(
      "No AI_GATEWAY_API_KEY or OPENROUTER_API_KEY in env; did not run voice:text-sample.",
    );
    process.exit(0);
  }

  const provider = gatewayKey ? "ai-gateway" : "openrouter";
  const model = voiceModelId();
  const lines: string[] = [
    "# Talk to Sarah voice text sample",
    "",
    `Model: \`${model}\` via ${provider}. Spoken text is \`filterSpokenVoiceReply\` (post-filter then ay eye), matching /api/voice/llm. Transcripts keep AI.`,
    "Each numbered item is a fresh conversation. Live Talk to Sarah uses the custom-llm endpoint so callers hear this filtered text.",
    "",
  ];

  console.log(`provider: ${provider}`);
  console.log(`model: ${model}`);
  console.log(`questions: ${items.length}`);

  for (const item of items) {
    const raw = await completeVoice([{ role: "user", content: item.question }]);
    if (raw == null) continue;
    const displayed = filterDisplayedVoiceTranscript(raw, item.question);
    const spoken = filterSpokenVoiceReply(raw, item.question);
    console.log(`#${item.id} ${item.section}`);
    console.log(`Q: ${item.question}`);
    console.log(`Spoken: ${spoken}\n`);
    lines.push(`### ${item.id}. ${item.section}`, "");
    lines.push(`**Visitor:** ${item.question}`, "");
    lines.push(`Expect: ${item.expect}`, "");
    lines.push("**Spoken** (after post-filter + ay eye, what callers hear):", "");
    lines.push(spoken || "(empty)", "");
    if (displayed !== spoken) {
      lines.push("Transcript (AI kept):", "");
      lines.push(displayed, "");
    }
  }

  const out = transcriptPath();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${lines.join("\n")}\n`);
  console.log(`transcript: ${out}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
