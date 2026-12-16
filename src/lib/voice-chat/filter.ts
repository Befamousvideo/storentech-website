import { rewriteClientPhrasing } from "@/lib/chat/confidentiality";
import { rewriteNamedToolPromises, stripUnsaidDetails } from "@/lib/chat/integrations";
import { rewriteShopWording, stripVisitorLeaks } from "@/lib/chat/visitor-copy";
import { fromSpokenAi } from "@/lib/voice-chat/speak-ai";

/** Displayed voice transcript: spoken A.I. becomes AI, then the same post-filter rules. */
export function filterDisplayedVoiceTranscript(text: string, question = "") {
  let next = fromSpokenAi(text);
  next = stripVisitorLeaks(next, question);
  next = rewriteNamedToolPromises(next);
  next = stripUnsaidDetails(next, question);
  next = rewriteShopWording(next, question);
  next = rewriteClientPhrasing(next);
  return next;
}
