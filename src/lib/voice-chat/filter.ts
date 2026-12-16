import { rewriteClientPhrasing } from "@/lib/chat/confidentiality";
import { applyRotatedClosing } from "@/lib/chat/closing";
import { discoveryReplyFor } from "@/lib/chat/discovery";
import {
  keepToOneQuestion,
  stripBannedFreeSentences,
  stripGuardWording,
  stripIndustryQuestionWhenKnown,
} from "@/lib/chat/guardrails";
import { SCAM_REPLY, isScamObjection } from "@/lib/chat/identity";
import {
  collapseDoubledWords,
  rewriteNamedToolPromises,
  stripUnpromptedStackBridge,
  stripUnsaidDetails,
} from "@/lib/chat/integrations";
import { leftoverFree } from "@/lib/leftover-free";
import { rewriteShopWording, stripVisitorLeaks } from "@/lib/chat/visitor-copy";
import { fromSpokenAi } from "@/lib/voice-chat/speak-ai";

type HistoryTurn = { role: "user" | "assistant"; content: string };

/**
 * Displayed voice transcript: spoken “ay eye” becomes AI, then the same
 * post-filter rules as typed chat wherever they can apply to a transcript.
 */
export function filterDisplayedVoiceTranscript(
  text: string,
  question = "",
  messages: HistoryTurn[] = [],
) {
  let next = fromSpokenAi(text);
  next = next.replace(/^Welcome!\s*/i, "");
  next = stripBannedFreeSentences(next);
  next = stripGuardWording(next);
  if (!question) return next;

  const discovery = discoveryReplyFor(question, messages);
  if (discovery) {
    next = discovery;
  } else if (isScamObjection(question)) {
    next = SCAM_REPLY;
  } else {
    next = stripVisitorLeaks(next, question);
    next = rewriteNamedToolPromises(next);
    next = stripUnpromptedStackBridge(next, question);
    next = stripUnsaidDetails(next, question);
    next = rewriteShopWording(next, question);
    next = collapseDoubledWords(next);
    next = rewriteClientPhrasing(next);
    next = stripGuardWording(next);
  }
  next = next.replace(/^Welcome!\s*/i, "");
  next = stripBannedFreeSentences(next);
  next = keepToOneQuestion(next);
  next = stripIndustryQuestionWhenKnown(next, question);
  next = applyRotatedClosing(next, question, [], question);
  if (leftoverFree(next)) next = stripBannedFreeSentences(next);
  return next;
}
