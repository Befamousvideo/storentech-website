import { CHAT_INSTRUCTIONS } from "@/lib/chat/prompt";

export const VOICE_CHANNEL_RULES = [
  "VOICE CHANNEL: you are speaking on the StorenTech website chat, not the phone.",
  "Use short spoken sentences. One idea per sentence.",
  "Say book a call and offer to show the button. Do not read URLs, links, or markdown.",
  "Never read phone numbers, email addresses, or street addresses.",
  "EVERY spoken reply, not only the greeting, must write AI as ay eye before it is spoken: ay eye, ay, eye Opportunity Map, ay eye powered. Never write the letters A and I together as one word, and never write A.I. A text formatter also rewrites leftover AI before TTS. Displayed transcripts may show AI.",
  "The typed chat so far is in the variable textChatSoFar. Use it as conversation context.",
  "Follow the same website chat rules above: no named-tool promises, bottleneck before tools, one question per reply, never repeat a question already asked, never re-ask what the visitor just told us, skip the industry question when the industry is known, only details from this conversation, walk through your business unless they are a manufacturer. Never offer unpaid wording. Close only with an approved Book a call line, never “Book a call if you want to talk it through” or “so Vincent can learn about your business” unless they asked how to get started. Do not open a reply with “Welcome!” after they already described a leak.",
].join("\n");

/** Per-session Vapi system prompt. Do not change the saved assistant voice or model. */
export function buildVoiceChatInstructions() {
  return `${CHAT_INSTRUCTIONS}\n\n${VOICE_CHANNEL_RULES}`;
}

export const VOICE_CHAT_INSTRUCTIONS = buildVoiceChatInstructions();
