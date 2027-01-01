import "server-only";

import { createGateway, streamText } from "ai";
import { chatModelId } from "@/lib/chat/enabled";
import type { ChatComplete, ChatStream } from "@/lib/chat/answer";
import { CHAT_INSTRUCTIONS } from "@/lib/chat/prompt";

/** Cap for a 3–5 sentence answer plus the closing CTA. */
export const CHAT_MAX_OUTPUT_TOKENS = 200;
export const CHAT_MAX_RETRIES = 0;
export const CHAT_GATEWAY_TIMEOUT_MS = 8_000;
export const CHAT_CACHE_SESSION = "storentech-ask-a-question";
/**
 * Temperature 0 plus seed 3896.
 * Grok/xAI Chat Completions documents `seed` as best-effort only —
 * "Determinism is not guaranteed" — and two live chat:sample runs at
 * feca34c still drifted on 13 model-written replies with this pair.
 * The Responses API (Grok's preferred path) does not list seed.
 * Keep spacexai/grok-4.20-non-reasoning (already provider-pinned in the
 * model id) and script predictable intents instead of switching models
 * to chase a seed the provider does not honour.
 */
export const CHAT_GATEWAY_TEMPERATURE = 0;
export const CHAT_GATEWAY_SEED = 3896;

function gatewayFor(apiKey: string) {
  return apiKey.trim()
    ? createGateway({ apiKey: apiKey.trim() })
    : createGateway();
}

function streamOptions(input: {
  instructions: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  apiKey: string;
}) {
  return {
    model: gatewayFor(input.apiKey)(chatModelId()),
    instructions: input.instructions || CHAT_INSTRUCTIONS,
    messages: input.messages,
    maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS,
    temperature: CHAT_GATEWAY_TEMPERATURE,
    seed: CHAT_GATEWAY_SEED,
    maxRetries: CHAT_MAX_RETRIES,
    abortSignal: AbortSignal.timeout(CHAT_GATEWAY_TIMEOUT_MS),
    headers: { "x-session-affinity": CHAT_CACHE_SESSION },
    providerOptions: {
      gateway: { caching: "auto" as const },
    },
  };
}

export const streamWithGateway: ChatStream = async ({
  instructions,
  messages,
  apiKey,
  onDelta,
}) => {
  const started = performance.now();
  let ttftMs: number | null = null;
  let text = "";
  const result = streamText(
    streamOptions({ instructions, messages, apiKey }),
  );
  for await (const delta of result.textStream) {
    if (!delta) continue;
    if (ttftMs == null) ttftMs = Math.max(0, Math.round(performance.now() - started));
    text += delta;
    if (onDelta?.(delta) === false) break;
  }
  return {
    text,
    ttftMs,
    gatewayMs: Math.max(0, Math.round(performance.now() - started)),
    retries: CHAT_MAX_RETRIES,
  };
};

export const completeWithGateway: ChatComplete = async (input) => {
  let first = true;
  const { text } = await streamWithGateway({
    ...input,
    onDelta: (delta) => {
      if (first) {
        first = false;
        input.onFirstToken?.();
      }
      void delta;
    },
  });
  return text;
};
