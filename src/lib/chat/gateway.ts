import "server-only";

import { createGateway, generateText } from "ai";
import { chatModelId } from "@/lib/chat/enabled";
import type { ChatComplete } from "@/lib/chat/answer";

/** ~4 short sentences. Paired with the prompt hard cap and filterReply clip. */
export const CHAT_MAX_OUTPUT_TOKENS = 128;

export const completeWithGateway: ChatComplete = async ({
  instructions,
  messages,
  apiKey,
}) => {
  const gateway = createGateway({ apiKey });
  const { text } = await generateText({
    model: gateway(chatModelId()),
    instructions,
    messages,
    maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS,
    temperature: 0.2,
  });

  return text;
};
