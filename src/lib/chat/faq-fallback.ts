import { answerFaqQuery, type FaqHelperResponse } from "@/lib/faq-helper";
import { isCallbackInvite } from "@/lib/chat/callback";
import { CHAT_KNOWLEDGE_VERSION } from "@/lib/chat/knowledge-base";

export type ChatMode = "ai" | "matched";

export type ChatReply = {
  mode: ChatMode;
  text: string;
  intent: FaqHelperResponse["intent"] | "ai";
  entryId: string | null;
  knowledgeVersion: string;
  sources: FaqHelperResponse["sources"];
  matched: boolean;
  showHandoff: boolean;
  showCallbackForm?: boolean;
};

export function faqFallback(
  query: string,
  mode: ChatMode = "matched",
  priorUser: string[] = [],
): ChatReply {
  const reply = answerFaqQuery(query, priorUser);
  return {
    mode,
    text: reply.text,
    intent: reply.intent,
    entryId: reply.entryId,
    knowledgeVersion: reply.knowledgeVersion,
    sources: reply.sources,
    matched: reply.matched,
    showHandoff: reply.showHandoff,
    showCallbackForm: isCallbackInvite(reply.text),
  };
}

export function aiReply(
  text: string,
  fallbackQuery: string,
  extra?: { showCallbackForm?: boolean; showHandoff?: boolean },
): ChatReply {
  const retrieved = answerFaqQuery(fallbackQuery);
  return {
    mode: "ai",
    text,
    intent: "ai",
    entryId: retrieved.matched ? retrieved.entryId : null,
    knowledgeVersion: CHAT_KNOWLEDGE_VERSION,
    sources: [],
    matched: false,
    showHandoff: extra?.showHandoff ?? true,
    showCallbackForm: extra?.showCallbackForm ?? false,
  };
}
