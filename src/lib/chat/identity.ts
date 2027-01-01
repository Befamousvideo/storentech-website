import { REQUEST_CALLBACK_MARKDOWN } from "@/lib/chat/callback";
import { BOOK_A_CALL_MARKDOWN } from "@/lib/chat/closing";

export const BOT_IDENTITY_REPLY =
  `Yes. I'm Sarah, StorenTech's AI assistant. I can keep answering here, or you can ${BOOK_A_CALL_MARKDOWN} or ${REQUEST_CALLBACK_MARKDOWN} to reach a person.`;

export const SCAM_REPLY =
  "Fair to ask. StorenTech maps where time leaks, then builds the automations that pay back first, scoped from an AI Opportunity Map — not a canned bot dropped on every business.";

export function isScamObjection(text: string) {
  const q = text.toLowerCase();
  return /\bscam\b/.test(q) || (/\buseless\b/.test(q) && /\bbots?\b/.test(q));
}

export function isBotIdentityQuestion(text: string) {
  const q = text.trim().toLowerCase().replace(/['’]/g, "'");
  return (
    /\bare you (?:a |an )?(?:bot|ai|human|person|real)\b/.test(q) ||
    /\bare you sarah\b/.test(q) ||
    /\bare you (?:an )?ai assistant\b/.test(q) ||
    /\bam i talking to (?:a |an )?(?:bot|person|human|ai)\b/.test(q)
  );
}
