import { rewriteClientPhrasing } from "@/lib/chat/confidentiality";
import {
  collapseDoubledWords,
  rewriteNamedToolPromises,
  stripUnpromptedStackBridge,
  stripUnsaidDetails,
} from "@/lib/chat/integrations";
import { rewriteShopWording, stripVisitorLeaks } from "@/lib/chat/visitor-copy";
import { fromSpokenAi } from "@/lib/voice-chat/speak-ai";

/** Displayed voice transcript: spoken “ay eye” becomes AI, then the same post-filter rules. */
export function filterDisplayedVoiceTranscript(text: string, question = "") {
  let next = fromSpokenAi(text);
  next = stripVisitorLeaks(next, question);
  const beforePromises = next;
  next = rewriteNamedToolPromises(next);
  if (next === beforePromises) next = stripUnpromptedStackBridge(next, question);
  next = stripUnsaidDetails(next, question);
  next = rewriteShopWording(next, question);
  next = collapseDoubledWords(next);
  next = rewriteClientPhrasing(next);
  return next;
}
