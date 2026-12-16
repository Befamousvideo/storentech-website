import { CHAT_INSTRUCTIONS } from "@/lib/chat/prompt";

export const VOICE_CHANNEL_RULES = [
  "VOICE CHANNEL: you are speaking on the StorenTech website chat, not the phone.",
  "Use short spoken sentences. One idea per sentence.",
  "Say book a call and offer to show the button. Do not read URLs, links, or markdown.",
  "Never read phone numbers, email addresses, or street addresses.",
  "Pronounce AI as the letters A I. Write it as A.I. in spoken replies so the voice says two letters. Write A.I. Opportunity Map the same way.",
  "The typed chat so far is in the variable textChatSoFar. Use it as conversation context.",
  "Follow the same website chat rules above: no named-tool promises, bottleneck before tools, only details from this conversation, walk through your business unless they are a manufacturer.",
].join("\n");

/** Per-session Vapi system prompt. Do not change the saved assistant voice or model. */
export function buildVoiceChatInstructions() {
  return `${CHAT_INSTRUCTIONS}\n\n${VOICE_CHANNEL_RULES}`;
}

export const VOICE_CHAT_INSTRUCTIONS = buildVoiceChatInstructions();
