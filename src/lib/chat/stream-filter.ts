import {
  hasBlockedVendor,
  hasSparkInventoryClaim,
} from "@/lib/chat/guardrails";
import { rewriteClientPhrasing } from "@/lib/chat/confidentiality";
import {
  hasVisitorGuardrailViolation,
  stripVisitorLeaks,
} from "@/lib/chat/visitor-copy";

export function takeCompleteSentences(buffer: string) {
  const last = Math.max(
    buffer.lastIndexOf("."),
    buffer.lastIndexOf("!"),
    buffer.lastIndexOf("?"),
  );
  if (last === -1) return { ready: "", rest: buffer };
  let end = last + 1;
  while (end < buffer.length && /["”']/.test(buffer[end] ?? "")) end += 1;
  return { ready: buffer.slice(0, end).trim(), rest: buffer.slice(end) };
}

export function streamTextFailsGuardrails(text: string, knowledgeBase: string) {
  const stripped = stripVisitorLeaks(text);
  if (!stripped) return false;
  if (hasVisitorGuardrailViolation(stripped)) return true;
  if (hasSparkInventoryClaim(stripped)) return true;
  if (hasBlockedVendor(stripped, knowledgeBase)) return true;
  if (/\bappointment booked\b/i.test(stripped) || /\byou(?:'re| are) booked\b/i.test(stripped)) {
    return true;
  }
  return false;
}

export function sanitizeStreamSentence(text: string) {
  return rewriteClientPhrasing(stripVisitorLeaks(text)).replace(/\s+/g, " ").trim();
}
