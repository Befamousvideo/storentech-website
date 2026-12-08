import "server-only";

import { createGateway, generateText } from "ai";
import { chatModelId } from "@/lib/chat/enabled";
import type { ChatComplete } from "@/lib/chat/answer";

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
    maxOutputTokens: 320,
    temperature: 0.2,
  });

  return text;
};
