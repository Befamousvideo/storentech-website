import { rewriteClientPhrasing } from "@/lib/chat/confidentiality";
import { applyRotatedClosing } from "@/lib/chat/closing";
import { discoveryReplyFor } from "@/lib/chat/discovery";
import {
  keepToOneQuestion,
  stripBannedFreeSentences,
  stripGuardWording,
  stripIndustryQuestionWhenKnown,
} from "@/lib/chat/guardrails";
import { isMechanicalDesignQuestion } from "@/lib/chat/offer-ladder";
import { SCAM_REPLY, isScamObjection } from "@/lib/chat/identity";
import {
  collapseDoubledWords,
  rewriteNamedToolPromises,
  stripUnpromptedStackBridge,
  stripUnsaidDetails,
} from "@/lib/chat/integrations";
import { leftoverFree } from "@/lib/leftover-free";
import { scriptedVoiceReplyFor } from "@/lib/chat/scripted-replies";
import { joinSentences, polishReplySentences, splitMarkdownSentences } from "@/lib/chat/sentences";
import { rewriteShopWording, stripVisitorLeaks } from "@/lib/chat/visitor-copy";
import { fromSpokenAi, toSpokenAi } from "@/lib/voice-chat/speak-ai";

type HistoryTurn = { role: "user" | "assistant"; content: string };

function stripUnpromptedMechanical(text: string, question: string) {
  if (isMechanicalDesignQuestion(question)) return text;
  return joinSentences(
    splitMarkdownSentences(text).filter(
      (part) =>
        !/not a mechanical(?: design| engineering| engineer)/i.test(part) &&
        !/\b(?:don't|do not|doesn't|we never)\s+do mechanical/i.test(part),
    ),
  );
}

function spokenBookACall(text: string) {
  return text
    .replace(/\[Book a call\]\([^)]+\)/gi, "Book a call")
    .replace(/https?:\/\/\S+/gi, "");
}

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

  const voiceScripted = scriptedVoiceReplyFor(question);
  const discovery = discoveryReplyFor(question, messages);
  if (voiceScripted) {
    next = voiceScripted;
  } else if (discovery) {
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
    next = stripUnpromptedMechanical(next, question);
  }
  next = next.replace(/^Welcome!\s*/i, "");
  next = stripBannedFreeSentences(next);
  next = keepToOneQuestion(next);
  next = polishReplySentences(next);
  next = stripIndustryQuestionWhenKnown(next, question);
  next = applyRotatedClosing(next, question, [], question);
  if (leftoverFree(next)) next = stripBannedFreeSentences(next);
  return next;
}

/** Text that reaches TTS after the same guardrails as the transcript. */
export function filterSpokenVoiceReply(
  text: string,
  question = "",
  messages: HistoryTurn[] = [],
) {
  return toSpokenAi(spokenBookACall(filterDisplayedVoiceTranscript(text, question, messages)));
}
