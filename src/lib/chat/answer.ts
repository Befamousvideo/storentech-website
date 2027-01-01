import {
  chatFailureReason,
  chatModelId,
  isAiChatLive,
  isAiChatRequested,
  redactLogSecrets,
} from "@/lib/chat/enabled";
import { aiReply, faqFallback, type ChatReply } from "@/lib/chat/faq-fallback";
import {
  CHAT_MAX_ASSISTANT_CHARS,
  CHAT_MAX_TURNS,
  CHAT_MAX_USER_CHARS,
  CHAT_RATE_LIMIT,
  CHAT_RATE_WINDOW_MS,
  bookingReply,
  contactPaymentReply,
  ensureNextStep,
  filterReply,
  injectionReply,
  isBuyingIntent,
  isOffTopic,
  isPromptInjection,
  isRetainerQuestion,
  offerLadderReplyFor,
  offTopicReply,
  rateLimitReply,
  sanitizeRetainerReply,
  turnLimitReply,
} from "@/lib/chat/guardrails";
import { applyRotatedClosing } from "@/lib/chat/closing";
import { stripVisitorLeaks } from "@/lib/chat/visitor-copy";
import { CHAT_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";
import { CHAT_INSTRUCTIONS } from "@/lib/chat/prompt";
import {
  sanitizeStreamSentence,
  streamTextFailsGuardrails,
  takeCompleteSentences,
} from "@/lib/chat/stream-filter";
import {
  elapsedMs,
  emptyTiming,
  estimateTokens,
  type ChatTiming,
} from "@/lib/chat/timing";
import { CALLBACK_INVITE, isCallbackRequest } from "@/lib/chat/callback";
import {
  CONFIDENTIALITY_REPLY,
  isConfidentialityQuestion,
  rewriteClientPhrasing,
} from "@/lib/chat/confidentiality";
import { discoveryReplyFor, firstTurnWelcome, industryOf } from "@/lib/chat/discovery";
import { polishReplySentences } from "@/lib/chat/sentences";
import { scriptedReplyFor } from "@/lib/chat/scripted-replies";
import {
  FRUSTRATION_REPLY,
  HUMAN_HANDOFF_REPLY,
  isFrustrationRequest,
  isHumanHandoffRequest,
} from "@/lib/chat/handoff";
import { trimConversationHistory } from "@/lib/chat/history";
import {
  BOT_IDENTITY_REPLY,
  SCAM_REPLY,
  isBotIdentityQuestion,
  isScamObjection,
} from "@/lib/chat/identity";
import {
  BRIDGE_REPLY,
  CASE_STATUS_REPLY,
  SHOPIFY_WORK_REPLY,
  isCaseStatusQuestion,
  isNamedToolQuestion,
  isShopifyWorkWithQuestion,
} from "@/lib/chat/integrations";
import {
  GET_STARTED_LINE_1,
  getStartedBody,
  isGetStartedQuestion,
  isMechanicalDesignQuestion,
  isPriceAndTimingQuestion,
} from "@/lib/chat/offer-ladder";
import { firstSentence, splitVisitorQuestions } from "@/lib/chat/questions";
import { classifyFaqIntent } from "@/lib/faq-helper";
import { classifyVisitorTopic } from "@/lib/chat/intents";
import { checkRateLimit } from "@/lib/rate-limit";

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type ChatComplete = (input: {
  instructions: string;
  messages: ChatTurn[];
  apiKey: string;
  onFirstToken?: () => void;
}) => Promise<string>;

export type ChatStreamResult = {
  text: string;
  ttftMs: number | null;
  gatewayMs: number;
  retries: number;
};

export type ChatStream = (input: {
  instructions: string;
  messages: ChatTurn[];
  apiKey: string;
  onDelta?: (delta: string) => boolean | void;
}) => Promise<ChatStreamResult>;

export type ChatAnswerOk = {
  ok: true;
  status: 200;
  reply: ChatReply;
  userTurns: number;
  userChars: number;
  timing: ChatTiming;
};

export type ChatAnswerErr = {
  ok: false;
  status: number;
  error: string;
  userTurns: number;
  userChars: number;
  timing: ChatTiming;
};

export type ChatAnswerResult = ChatAnswerOk | ChatAnswerErr;

function asRecord(value: unknown) {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function logChat(payload: Record<string, unknown>) {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (/key|token|secret|password|authorization/i.test(key)) continue;
    safe[key] =
      typeof value === "string" ? redactLogSecrets(value) : value;
  }
  console.info(JSON.stringify({ scope: "chat", ...safe }));
}

function closingSeedFor(question: string, userTurns: number) {
  return `${userTurns}:${question}`;
}

function usedClosingsFrom(messages: ChatTurn[]) {
  return messages.filter((row) => row.role === "assistant").map((row) => row.content);
}

function applyPostFilter(
  generated: string,
  question: string,
  userTurns = 1,
  usedClosings: readonly string[] = [],
) {
  const seed = closingSeedFor(question, userTurns);
  let text = filterReply(generated, CHAT_KNOWLEDGE_BASE, question, seed, usedClosings);
  if (isRetainerQuestion(question)) {
    text = sanitizeRetainerReply(text);
  }
  if (isBuyingIntent(question)) {
    text = filterReply(
      ensureNextStep(text, seed, usedClosings),
      CHAT_KNOWLEDGE_BASE,
      question,
      seed,
      usedClosings,
    );
  }
  return text;
}

function createStreamGuard(onSafeDelta?: (delta: string) => void) {
  let buffer = "";
  let emitted = "";
  let failed = false;

  function emit(clean: string) {
    const piece = emitted ? ` ${clean}` : clean;
    emitted = emitted ? `${emitted} ${clean}` : clean;
    onSafeDelta?.(piece);
  }

  function push(delta: string): boolean {
    if (failed) return false;
    buffer += delta;
    const { ready, rest } = takeCompleteSentences(buffer);
    buffer = rest;
    if (!ready) return true;
    const clean = sanitizeStreamSentence(ready);
    if (!clean) return true;
    const combined = emitted ? `${emitted} ${clean}` : clean;
    if (streamTextFailsGuardrails(clean, CHAT_KNOWLEDGE_BASE) ||
      streamTextFailsGuardrails(combined, CHAT_KNOWLEDGE_BASE)) {
      failed = true;
      return false;
    }
    emit(clean);
    return true;
  }

  function finish() {
    if (failed) return { text: emitted, failed: true };
    const tail = sanitizeStreamSentence(buffer);
    if (tail) {
      const combined = emitted ? `${emitted} ${tail}` : tail;
      if (streamTextFailsGuardrails(tail, CHAT_KNOWLEDGE_BASE) ||
        streamTextFailsGuardrails(combined, CHAT_KNOWLEDGE_BASE)) {
        return { text: emitted, failed: true };
      }
      emit(tail);
    }
    return { text: emitted, failed: false };
  }

  return { push, finish };
}

export async function answerChat(input: {
  body: unknown;
  ip: string;
  complete: ChatComplete;
  stream?: ChatStream;
  onSafeDelta?: (delta: string) => void;
  now?: number;
  env?: Record<string, string | undefined>;
  oidcToken?: string;
}): Promise<ChatAnswerResult> {
  const started = performance.now();
  const timing = emptyTiming();
  const env = input.env ?? process.env;

  const fail = (status: number, error: string, userTurns = 0, userChars = 0): ChatAnswerErr => {
    timing.totalMs = elapsedMs(started);
    return { ok: false, status, error, userTurns, userChars, timing };
  };

  const record = asRecord(input.body);
  const rawMessages = record?.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    timing.parseMs = elapsedMs(started);
    return fail(400, "Send a question.");
  }

  const messages: ChatTurn[] = [];
  for (const item of rawMessages) {
    const message = asRecord(item);
    const role = message?.role;
    const content = message?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      timing.parseMs = elapsedMs(started);
      return fail(400, "Send a question.");
    }
    const text = content.replace(/\u0000/g, "").trim();
    if (!text) {
      timing.parseMs = elapsedMs(started);
      return fail(400, "Send a question.");
    }
    if (role === "user" && text.length > CHAT_MAX_USER_CHARS) {
      timing.parseMs = elapsedMs(started);
      return fail(
        400,
        "Keep each message under 500 characters.",
        messages.filter((row) => row.role === "user").length,
        text.length,
      );
    }
    if (role === "assistant" && text.length > CHAT_MAX_ASSISTANT_CHARS) {
      timing.parseMs = elapsedMs(started);
      return fail(400, "A message is too long.");
    }
    messages.push({ role, content: text });
  }

  const userMessages = messages.filter((message) => message.role === "user");
  const latest = messages[messages.length - 1];
  const userChars = latest?.role === "user" ? latest.content.length : 0;
  const userTurns = userMessages.length;
  const priorUser = userMessages.slice(0, -1).map((message) => message.content);
  const usedClosings = usedClosingsFrom(messages);
  timing.parseMs = elapsedMs(started);

  if (!latest || latest.role !== "user") {
    return fail(400, "Send a question.", userTurns, userChars);
  }

  const ok = (reply: ChatReply): ChatAnswerOk => {
    timing.totalMs = elapsedMs(started);
    return {
      ok: true,
      status: 200,
      reply,
      userTurns,
      userChars,
      timing,
    };
  };

  const limited = checkRateLimit(
    `chat:${input.ip || "unknown"}`,
    CHAT_RATE_WINDOW_MS,
    CHAT_RATE_LIMIT,
  );
  if (!limited.ok) {
    return ok({
      ...faqFallback(latest.content, "matched", priorUser),
      text: rateLimitReply(),
      intent: "unsupported",
      matched: false,
    });
  }

  if (userTurns > CHAT_MAX_TURNS || messages.length > CHAT_MAX_TURNS * 2) {
    return ok({
      ...faqFallback(latest.content, "matched", priorUser),
      text: turnLimitReply(),
      matched: false,
    });
  }

  if (isCallbackRequest(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "callback_invite",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(CALLBACK_INVITE, latest.content, {
        showCallbackForm: true,
        showHandoff: false,
      }),
    );
  }

  if (isFrustrationRequest(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "human_handoff",
      reason: "frustration",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(FRUSTRATION_REPLY, latest.content, {
        showCallbackForm: true,
        showHandoff: false,
      }),
    );
  }

  if (isHumanHandoffRequest(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "human_handoff",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(HUMAN_HANDOFF_REPLY, latest.content, {
        showCallbackForm: true,
        showHandoff: false,
      }),
    );
  }

  if (isScamObjection(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "scam_objection",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(
        applyRotatedClosing(
          SCAM_REPLY,
          closingSeedFor(latest.content, userTurns),
          usedClosings,
          latest.content,
        ),
        latest.content,
      ),
    );
  }

  if (isBotIdentityQuestion(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "bot_identity",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(BOT_IDENTITY_REPLY, latest.content, {
        showCallbackForm: true,
        showHandoff: false,
      }),
    );
  }

  if (isCaseStatusQuestion(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "case_status",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(aiReply(CASE_STATUS_REPLY, latest.content));
  }

  if (isShopifyWorkWithQuestion(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "shopify_work_with",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(aiReply(SHOPIFY_WORK_REPLY, latest.content));
  }

  if (
    isNamedToolQuestion(latest.content) &&
    industryOf(latest.content) !== "law"
  ) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "named_tool",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(
        applyRotatedClosing(
          BRIDGE_REPLY,
          closingSeedFor(latest.content, userTurns),
          usedClosings,
          latest.content,
        ),
        latest.content,
      ),
    );
  }

  if (classifyVisitorTopic(latest.content, priorUser) === "property-managers") {
    const fallback = faqFallback(latest.content, "matched", priorUser);
    if (fallback.matched) {
      timing.totalMs = elapsedMs(started);
      logChat({
        outcome: "ai",
        reason: "property-managers",
        userTurns,
        userChars,
        ...timing,
      });
      return ok({
        ...fallback,
        text: applyPostFilter(fallback.text, latest.content, userTurns, usedClosings),
      });
    }
  }

  if (isConfidentialityQuestion(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "confidentiality",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(
        applyRotatedClosing(
          CONFIDENTIALITY_REPLY,
          closingSeedFor(latest.content, userTurns),
          usedClosings,
          latest.content,
        ),
        latest.content,
      ),
    );
  }

  const multi = multiQuestionReply(latest.content, messages, priorUser);
  if (multi) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "multi_question",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(multi);
  }

  const apiKey = input.oidcToken?.trim() || env.AI_GATEWAY_API_KEY?.trim() || "";
  const live = isAiChatLive(env, apiKey);
  if (!live) {
    const reason = !isAiChatRequested(env) ? "disabled" : "missing_credentials";
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: reason === "missing_credentials" ? "faq_fallback" : "faq",
      reason,
      userTurns,
      userChars,
      ...timing,
    });
    return ok(faqFallback(latest.content, "matched", priorUser));
  }

  if (userMessages.some((message) => isPromptInjection(message.content))) {
    return ok({
      ...faqFallback(latest.content, "matched", priorUser),
      text: injectionReply(),
      intent: "injection",
      matched: false,
    });
  }

  const classified = classifyFaqIntent(latest.content);
  if (classified === "booking") {
    return ok({
      ...faqFallback(latest.content, "matched", priorUser),
      text: bookingReply(),
      intent: "booking",
      matched: false,
    });
  }
  if (classified === "contact_payment") {
    return ok({
      ...faqFallback(latest.content, "matched", priorUser),
      text: contactPaymentReply(),
      intent: "contact_payment",
      matched: false,
    });
  }
  if (classified === "injection") {
    return ok({
      ...faqFallback(latest.content, "matched", priorUser),
      text: injectionReply(),
      intent: "injection",
      matched: false,
    });
  }

  const seed = closingSeedFor(latest.content, userTurns);
  const scripted = scriptedReplyFor(latest.content, messages);
  if (scripted) {
    const filterStarted = performance.now();
    let text = polishReplySentences(rewriteClientPhrasing(scripted.body));
    if (scripted.welcome) {
      text = firstTurnWelcome(text, messages, latest.content);
    }
    text = stripVisitorLeaks(text, seed, usedClosings);
    if (scripted.rotateClose) {
      text = applyRotatedClosing(text, seed, usedClosings, latest.content);
    }
    timing.filterMs = elapsedMs(filterStarted);
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "scripted",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(aiReply(text, latest.content));
  }

  if (isOffTopic(latest.content)) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "off_topic",
      userTurns,
      userChars,
      ...timing,
    });
    return ok(
      aiReply(
        applyRotatedClosing(offTopicReply(), seed, usedClosings, latest.content),
        latest.content,
      ),
    );
  }

  const ladder = offerLadderReplyFor(latest.content, seed);
  if (ladder) {
    const filterStarted = performance.now();
    const cleaned = stripVisitorLeaks(ladder, seed, usedClosings);
    const text = isMechanicalDesignQuestion(latest.content)
      ? cleaned
      : applyRotatedClosing(cleaned, seed, usedClosings, latest.content);
    timing.filterMs = elapsedMs(filterStarted);
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "ladder",
      userTurns,
      userChars,
      model: chatModelId(env),
      ...timing,
    });
    return ok(aiReply(text, latest.content));
  }

  const discovery = discoveryReplyFor(latest.content, messages);
  if (discovery) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      reason: "discovery",
      userTurns,
      userChars,
      model: chatModelId(env),
      ...timing,
    });
    return ok(
      aiReply(
        applyRotatedClosing(
          stripVisitorLeaks(discovery, seed, usedClosings),
          seed,
          usedClosings,
          latest.content,
        ),
        latest.content,
        { showHandoff: false },
      ),
    );
  }

  const promptStarted = performance.now();
  const instructions = CHAT_INSTRUCTIONS;
  timing.promptMs = elapsedMs(promptStarted);
  timing.promptChars = instructions.length;
  timing.promptTokensEst = estimateTokens(instructions.length);

  const matched = () => faqFallback(latest.content, "matched", priorUser);
  const useStream = Boolean(input.stream && input.onSafeDelta);
  const modelMessages = trimConversationHistory(messages);

  try {
    let generated = "";
    if (useStream && input.stream) {
      const guard = createStreamGuard(input.onSafeDelta);
      const streamed = await input.stream({
        instructions,
        messages: modelMessages,
        apiKey,
        onDelta: (delta) => guard.push(delta),
      });
      timing.gatewayCalls = 1;
      timing.retries = streamed.retries;
      timing.gatewayMs = streamed.gatewayMs;
      timing.gatewayTtftMs = streamed.ttftMs;
      const guarded = guard.finish();
      if (guarded.failed) {
        timing.filterMs = 0;
        timing.totalMs = elapsedMs(started);
        logChat({
          outcome: "faq_fallback",
          reason: "stream_filter",
          userTurns,
          userChars,
          model: chatModelId(env),
          ...timing,
        });
        return ok(matched());
      }
      generated = guarded.text || streamed.text;
    } else {
      const gatewayStarted = performance.now();
      timing.gatewayCalls = 1;
      generated = await input.complete({
        instructions,
        messages: modelMessages,
        apiKey,
        onFirstToken: () => {
          if (timing.gatewayTtftMs == null) {
            timing.gatewayTtftMs = elapsedMs(gatewayStarted);
          }
        },
      });
      timing.gatewayMs = elapsedMs(gatewayStarted);
      timing.retries = 0;
    }

    const filterStarted = performance.now();
    const text = applyPostFilter(generated, latest.content, userTurns, usedClosings);
    timing.filterMs = elapsedMs(filterStarted);
    if (streamTextFailsGuardrails(text, CHAT_KNOWLEDGE_BASE)) {
      timing.totalMs = elapsedMs(started);
      logChat({
        outcome: "faq_fallback",
        reason: "post_filter",
        userTurns,
        userChars,
        model: chatModelId(env),
        ...timing,
      });
      return ok(matched());
    }

    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "ai",
      userTurns,
      userChars,
      model: chatModelId(env),
      ...timing,
    });
    return ok(aiReply(text, latest.content));
  } catch (error) {
    timing.totalMs = elapsedMs(started);
    logChat({
      outcome: "faq_fallback",
      reason: chatFailureReason(error),
      userTurns,
      userChars,
      model: chatModelId(env),
      ...timing,
    });
    return ok(matched());
  }
}

function groundedSentence(question: string, messages: ChatTurn[], priorUser: string[]) {
  if (isConfidentialityQuestion(question)) return CONFIDENTIALITY_REPLY;
  if (isGetStartedQuestion(question)) {
    return `${GET_STARTED_LINE_1} ${getStartedBody()}`;
  }
  const discovery = discoveryReplyFor(question, messages);
  if (discovery) return discovery;
  const ladder = offerLadderReplyFor(question);
  if (ladder) return firstSentence(stripVisitorLeaks(ladder));
  const fallback = faqFallback(question, "matched", priorUser);
  if (fallback.matched) return firstSentence(fallback.text);
  return null;
}

function multiQuestionReply(
  question: string,
  messages: ChatTurn[],
  priorUser: string[],
): ChatReply | null {
  if (isPriceAndTimingQuestion(question)) return null;
  const parts = splitVisitorQuestions(question);
  if (parts.length < 2) return null;
  const items = parts.slice(0, 3).map((part) => ({
    getStarted: isGetStartedQuestion(part),
    head: groundedSentence(part, messages, priorUser),
  }));
  if (items.some((item) => !item.head)) return null;
  items.sort((a, b) => Number(b.getStarted) - Number(a.getStarted));
  const text = applyRotatedClosing(
    stripVisitorLeaks(
      items.map((item) => item.head).join(" "),
      question,
      usedClosingsFrom(messages),
    ),
    question,
    usedClosingsFrom(messages),
    question,
  );
  return aiReply(text, question);
}
