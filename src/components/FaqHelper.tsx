"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChatCallbackForm } from "@/components/ChatCallbackForm";
import { ChatText } from "@/components/ChatText";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import styles from "@/components/FaqHelper.module.css";
import { BOOK_A_CALL_CHIP, CALLBACK_CHIP, suggestedChips } from "@/lib/chat/chips";
import { CHAT_PERSONA } from "@/lib/chat/persona";
import { CHAT_BOOK_CTA } from "@/lib/chat/public-flag";
import {
  CHAT_SAVE_NOTICE,
  CHAT_SAVE_NOTICE_LINK_LABEL,
} from "@/lib/chat/save-notice";
import { BOOKING_CTA_HREF, offer } from "@/lib/site";
import {
  logBookACallClick,
  visitorChatContext,
} from "@/lib/chat/visitor-session";
import { answerFaqQuery, type FaqHelperResponse } from "@/lib/faq-helper";
import { VoiceChat, type VoiceLiveTurn } from "@/components/VoiceChat";

const ASK_A_QUESTION = "Ask a Question";

type HelperReply = FaqHelperResponse & {
  mode?: "faq" | "ai";
  showCallbackForm?: boolean;
};

type Turn = {
  role: "user" | "helper";
  text: string;
  reply?: HelperReply;
  pending?: boolean;
  greeting?: boolean;
  showCallbackForm?: boolean;
  channel?: "text" | "voice";
  partial?: boolean;
};

type ChatApiPayload = {
  ok?: boolean;
  mode?: "faq" | "ai" | "matched";
  text?: string;
  intent?: FaqHelperResponse["intent"] | "ai";
  entryId?: string | null;
  knowledgeVersion?: string;
  sources?: FaqHelperResponse["sources"];
  matched?: boolean;
  showHandoff?: boolean;
  showCallbackForm?: boolean;
  error?: string;
};

type ChatSseEvent = {
  type?: "start" | "delta" | "done" | "replace";
  mode?: "faq" | "ai" | "matched";
  text?: string;
  intent?: ChatApiPayload["intent"];
  entryId?: string | null;
  knowledgeVersion?: string;
  sources?: FaqHelperResponse["sources"];
  matched?: boolean;
  showHandoff?: boolean;
  showCallbackForm?: boolean;
};

function payloadToReply(
  payload: ChatApiPayload,
  fallback: HelperReply,
): HelperReply {
  if (!payload.ok || !payload.text) {
    throw new Error(payload.error || "unavailable");
  }
  return {
    mode: payload.mode === "ai" ? "ai" : "faq",
    intent: payload.intent === "ai" ? "faq" : (payload.intent ?? "unknown"),
    text: payload.text,
    entryId: payload.entryId ?? null,
    entryVersion: null,
    knowledgeVersion: payload.knowledgeVersion ?? fallback.knowledgeVersion,
    sources: payload.sources ?? [],
    showHandoff: payload.showHandoff ?? true,
    showCallbackForm: payload.showCallbackForm ?? false,
    matched: payload.matched ?? false,
  };
}

function parseSseBlock(block: string): ChatSseEvent | null {
  const line = block
    .split("\n")
    .map((row) => row.trimEnd())
    .find((row) => row.startsWith("data:"));
  if (!line) return null;
  const raw = line.replace(/^data:\s*/, "");
  if (!raw || raw === "[DONE]") return null;
  try {
    return JSON.parse(raw) as ChatSseEvent;
  } catch {
    return null;
  }
}

async function readChatSse(
  response: Response,
  onDelta: (text: string) => void,
): Promise<ChatApiPayload> {
  if (!response.body) {
    throw new Error("unavailable");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let payload: ChatApiPayload = { ok: true, mode: "ai", text: "" };

  const apply = (event: ChatSseEvent) => {
    if (event.type === "delta" && event.text) {
      text += event.text;
      payload = { ...payload, ok: true, text };
      onDelta(text);
      return;
    }
    if (event.type === "replace" || event.type === "done") {
      text = event.text ?? text;
      payload = {
        ok: true,
        mode: event.mode === "ai" ? "ai" : "matched",
        text,
        intent: event.intent,
        entryId: event.entryId,
        knowledgeVersion: event.knowledgeVersion,
        sources: event.sources,
        matched: event.matched,
        showHandoff: event.showHandoff,
        showCallbackForm: event.showCallbackForm,
      };
      onDelta(text);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const event = parseSseBlock(part);
      if (event) apply(event);
    }
  }
  if (buffer.trim()) {
    const event = parseSseBlock(buffer);
    if (event) apply(event);
  }
  if (!payload.text) throw new Error("unavailable");
  return payload;
}

function TypingDots() {
  return (
    <span
      className={styles.typing}
      role="status"
      aria-live="polite"
      aria-label={`${CHAT_PERSONA.name} is typing`}
    >
      <span className={styles.dot} />
      <span className={styles.dot} />
      <span className={styles.dot} />
    </span>
  );
}

export function FaqHelper() {
  const panelId = useId();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const [voiceLive, setVoiceLive] = useState(false);
  const voiceBaseRef = useRef<Turn[]>([]);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const wasOpen = useRef(false);

  function closePanel() {
    setOpen(false);
  }

  function openPanel() {
    setTurns((current) =>
      current.length === 0
        ? [{ role: "helper", text: CHAT_PERSONA.greeting, greeting: true }]
        : current,
    );
    setOpen(true);
  }

  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
    } else if (wasOpen.current) {
      launcherRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        return;
      }
      if (event.key !== "Tab") return;
      const root = panelRef.current;
      if (!root) return;
      const nodes = [
        ...root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((el) => !el.closest('[aria-hidden="true"]'));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [open, turns]);

  function localReply(question: string, history: Turn[] = []): HelperReply {
    const prior = history
      .filter((turn) => turn.role === "user" && !turn.pending)
      .map((turn) => turn.text);
    return { ...answerFaqQuery(question, prior), mode: "faq" };
  }

  async function remoteReply(
    question: string,
    history: Turn[],
    onDelta: (text: string) => void = () => {},
  ): Promise<HelperReply> {
    const messages = [
      ...history
        .filter((turn) => !turn.pending && turn.text.trim())
        .map((turn) => ({
          role: turn.role === "user" ? "user" : "assistant",
          content: turn.text,
        })),
      { role: "user", content: question },
    ];

    const context = visitorChatContext();
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ messages, ...context }),
    });
    const fallback = localReply(question, history);
    const contentType = response.headers?.get?.("content-type") ?? "";
    let payload: ChatApiPayload;
    if (contentType.includes("text/event-stream")) {
      payload = await readChatSse(response, onDelta);
    } else {
      payload = (await response.json()) as ChatApiPayload;
    }
    if (!response.ok) {
      throw new Error(payload.error || "unavailable");
    }
    return payloadToReply(payload, fallback);
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || pending) return;
    setDraft("");
    const userTurn: Turn = { role: "user", text };
    setTurns((current) => [...current, userTurn]);

    setPending(true);
    setTurns((current) => [
      ...current,
      { role: "helper", text: "", pending: true },
    ]);
    const history = turns;
    try {
      const reply = await remoteReply(text, history, (streamed) => {
        setTurns((current) =>
          current.map((turn) =>
            turn.pending ? { ...turn, text: streamed } : turn,
          ),
        );
      });
      setTurns((current) => [
        ...current.filter((turn) => !turn.pending),
        {
          role: "helper",
          text: reply.text,
          reply,
          showCallbackForm: reply.showCallbackForm,
        },
      ]);
    } catch {
      const reply = localReply(text, history);
      setTurns((current) => [
        ...current.filter((turn) => !turn.pending),
        { role: "helper", text: reply.text, reply },
      ]);
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  function onChip(item: string) {
    if (item === BOOK_A_CALL_CHIP) {
      const ctx = visitorChatContext();
      logBookACallClick(ctx.sessionId, ctx.pagePath);
      window.open(BOOKING_CTA_HREF, "_blank", "noopener,noreferrer");
      return;
    }
    ask(item);
  }

  function showCallbackOnLastHelper() {
    setTurns((current) => {
      const last = current[current.length - 1];
      if (last?.role === "helper") {
        return current.map((row, index) =>
          index === current.length - 1 ? { ...row, showCallbackForm: true } : row,
        );
      }
      return [
        ...current,
        { role: "helper", text: "You can request a callback below.", showCallbackForm: true },
      ];
    });
  }

  const chips = suggestedChips(turns);

  return (
    <div className={styles.root} data-open={open ? "true" : "false"}>
      {open ? (
        <section
          ref={panelRef}
          id={panelId}
          className={styles.panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <div className={styles.header}>
            <div className={styles.identity}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.avatar}
                src={CHAT_PERSONA.avatarSrc}
                alt={CHAT_PERSONA.avatarAlt}
                width={40}
                height={40}
              />
              <div>
                <p className={styles.personaName}>{CHAT_PERSONA.name}</p>
                <p className={styles.roleLine}>{CHAT_PERSONA.roleLine}</p>
                <h2 id={titleId} className={styles.title}>
                  {ASK_A_QUESTION}
                </h2>
              </div>
            </div>
            <button
              ref={closeRef}
              className={styles.close}
              type="button"
              aria-label={`Close ${ASK_A_QUESTION}`}
              onClick={closePanel}
            >
              ×
            </button>
          </div>

          <div
            ref={logRef}
            className={styles.log}
            role="log"
            aria-live="polite"
            aria-busy={pending || voiceLive}
            aria-relevant="additions text"
          >
            {turns.map((turn, index) => (
              <div
                key={`${turn.role}-${index}`}
                className={`${styles.turn} ${
                  turn.role === "user" ? styles.turnUser : styles.turnHelper
                } ${turn.channel === "voice" ? styles.turnVoice : ""}`}
              >
                <span className={styles.turnLabel}>
                  {turn.channel === "voice" ? (
                    <span className={styles.micMark} aria-hidden="true" />
                  ) : null}
                  {turn.role === "user" ? "You" : CHAT_PERSONA.name}
                </span>
                {turn.role === "helper" && turn.pending && !turn.text ? (
                  <TypingDots />
                ) : (
                  <p>
                    {turn.role === "helper" ? (
                      <ChatText
                        text={turn.text}
                        onBookClick={() => {
                          const ctx = visitorChatContext();
                          logBookACallClick(ctx.sessionId, ctx.pagePath);
                        }}
                        onCallbackClick={showCallbackOnLastHelper}
                      />
                    ) : (
                      turn.text
                    )}
                  </p>
                )}
                {turn.showCallbackForm ? (
                  <ChatCallbackForm
                    sessionId={visitorChatContext().sessionId}
                    conversationSummary={turns
                      .filter((row) => !row.pending)
                      .map(
                        (row) =>
                          `${row.role === "user" ? "Visitor" : "Assistant"}: ${row.text}`,
                      )
                      .join("\n")
                      .slice(0, 2000)}
                    onConfirmed={(text) => {
                      setTurns((current) => [
                        ...current.map((row) =>
                          row.showCallbackForm
                            ? { ...row, showCallbackForm: false }
                            : row,
                        ),
                        { role: "helper", text },
                      ]);
                    }}
                  />
                ) : null}
              </div>
            ))}
          </div>

          <div className={styles.footer}>
            {chips.length > 0 ? (
              <div className={styles.suggestions} role="group" aria-label="Suggested questions">
                {chips.map((item) => (
                  <button
                    key={item}
                    className={styles.chip}
                    type="button"
                    disabled={pending || voiceLive}
                    onClick={() => onChip(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            ) : null}
            <p className={styles.notice}>
              {CHAT_SAVE_NOTICE}{" "}
              <Link href="/privacy">{CHAT_SAVE_NOTICE_LINK_LABEL}</Link>
            </p>
            <form className={styles.form} onSubmit={onSubmit}>
              <label className={styles.srOnly} htmlFor={`${panelId}-q`}>
                Question
              </label>
              <input
                id={`${panelId}-q`}
                className={styles.input}
                value={draft}
                maxLength={500}
                autoComplete="off"
                enterKeyHint="send"
                disabled={pending || voiceLive}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about services or process"
              />
              <button className={styles.submit} type="submit" disabled={pending || voiceLive}>
                {pending ? "Sending" : "Ask"}
              </button>
              <VoiceChat
                history={turns}
                nextTurnIndex={turns.filter((turn) => turn.role === "user" && !turn.pending).length + 1}
                disabled={pending}
                onStart={() => {
                  voiceBaseRef.current = turns;
                  setVoiceLive(true);
                }}
                onLiveTurns={(live: VoiceLiveTurn[]) => {
                  setTurns([...voiceBaseRef.current, ...live]);
                }}
                onEnd={() => setVoiceLive(false)}
                onFallback={(text) => {
                  setVoiceLive(false);
                  setTurns((current) => [...current, { role: "helper", text }]);
                }}
              />
            </form>
            <div className={styles.handoffs}>
              <IntakeLink
                className={`btn btn-solid ${styles.handoff}`}
                onClick={() => {
                  const ctx = visitorChatContext();
                  logBookACallClick(ctx.sessionId, ctx.pagePath);
                }}
              >
                {CHAT_BOOK_CTA}
              </IntakeLink>
              <InterviewLink className={`btn ${styles.handoff}`}>
                {offer.interviewCtaShort}
              </InterviewLink>
            </div>
          </div>
        </section>
      ) : null}

      {open ? null : (
        <button
          ref={launcherRef}
          className={styles.launcher}
          type="button"
          aria-expanded={false}
          aria-controls={panelId}
          aria-label={ASK_A_QUESTION}
          title={ASK_A_QUESTION}
          onClick={openPanel}
        >
          {ASK_A_QUESTION}
        </button>
      )}
    </div>
  );
}
