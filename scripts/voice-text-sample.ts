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
import { filterDisplayedVoiceTranscript } from "@/lib/voice-chat/filter";
import { toSpokenAi } from "@/lib/voice-chat/speak-ai";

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
      temperature: 0.2,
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
    temperature: 0.2,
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
    `Model: \`${model}\` via ${provider}. Prompt: website voice instructions. Post-filter: \`filterDisplayedVoiceTranscript\` (transcripts keep AI).`,
    "Each numbered item is a fresh conversation. Live Talk to Sarah uses the same model on the transient assistant.",
    "",
  ];

  console.log(`provider: ${provider}`);
  console.log(`model: ${model}`);
  console.log(`questions: ${items.length}`);

  for (const item of items) {
    const raw = await completeVoice([{ role: "user", content: item.question }]);
    if (raw == null) continue;
    const spoken = toSpokenAi(raw);
    const displayed = filterDisplayedVoiceTranscript(raw, item.question);
    console.log(`#${item.id} ${item.section}`);
    console.log(`Q: ${item.question}`);
    console.log(`A: ${displayed}\n`);
    lines.push(`### ${item.id}. ${item.section}`, "");
    lines.push(`**Visitor:** ${item.question}`, "");
    lines.push(`Expect: ${item.expect}`, "");
    lines.push("**Assistant** (after post-filter, transcripts keep AI):", "");
    lines.push(displayed || "(empty)", "");
    if (spoken !== displayed) {
      lines.push("Spoken (ay eye rewrite, not the transcript):", "");
      lines.push(spoken, "");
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
