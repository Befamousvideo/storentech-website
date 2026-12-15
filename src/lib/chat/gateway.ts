import "server-only";

import { createGateway, generateText } from "ai";
import { chatModelId } from "@/lib/chat/enabled";
import type { ChatComplete } from "@/lib/chat/answer";

/** Enough for a full 4-sentence answer plus the closing CTA line. */
export const CHAT_MAX_OUTPUT_TOKENS = 220;

export const completeWithGateway: ChatComplete = async ({
  instructions,
  messages,
  apiKey,
}) => {
  const gateway = apiKey.trim()
    ? createGateway({ apiKey: apiKey.trim() })
    : createGateway();
  const { text } = await generateText({
    model: gateway(chatModelId()),
    instructions,
    messages,
    maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS,
    temperature: 0.2,
  });

  return text;
};
