"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import styles from "@/components/FaqHelper.module.css";
import type { ChatClientContext } from "@/lib/chat/session-context";
import { visitorChatContext } from "@/lib/chat/visitor-session";
import { filterDisplayedVoiceTranscript } from "@/lib/voice-chat/filter";
import { VOICE_CHAT_INSTRUCTIONS } from "@/lib/voice-chat/prompt";
import {
  classifyVoiceError,
  createVapiProvider,
  hasWebRtcSupport,
  mergeTranscript,
  pairFinalTurns,
  unlockAudioPlayback,
  type TranscriptEvent,
  type VoiceBubble,
  type VoiceProvider,
  type VoiceStatus,
} from "@/lib/voice";
import { fallbackForVoiceError, VOICE_COPY } from "@/lib/voice-chat/copy";
import { formatTextChatSoFar, getOrCreateVoiceVisitorId } from "@/lib/voice-chat/visitor";

export type VoiceLiveTurn = {
  role: "user" | "helper";
  text: string;
  channel: "voice";
  partial?: boolean;
};

type HistoryTurn = {
  role: "user" | "helper";
  text: string;
  pending?: boolean;
};

type CreateProvider = typeof createVapiProvider;

type VoiceChatProps = {
  history: HistoryTurn[];
  nextTurnIndex: number;
  disabled?: boolean;
  createProvider?: CreateProvider;
  onStart: () => void;
  onLiveTurns: (turns: VoiceLiveTurn[]) => void;
  onEnd: () => void;
  onFallback: (text: string) => void;
};

type SessionPayload = {
  ok?: boolean;
  enabled?: boolean;
  maxSeconds?: number;
  error?: string;
};

function bubblesToTurns(bubbles: VoiceBubble[]): VoiceLiveTurn[] {
  return bubbles.map((bubble) => ({
    role: bubble.role === "user" ? "user" : "helper",
    text: bubble.role === "assistant" ? filterDisplayedVoiceTranscript(bubble.text) : bubble.text,
    channel: "voice",
    partial: !bubble.isFinal,
  }));
}

function persistPairs(
  pairs: Array<{ question: string; answer: string }>,
  startIndex: number,
  ctx: ChatClientContext,
) {
  pairs.forEach((pair, offset) => {
    void fetch("/api/voice/turn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...ctx,
        turnIndex: startIndex + offset,
        question: pair.question,
        answer: filterDisplayedVoiceTranscript(pair.answer, pair.question),
      }),
      keepalive: true,
    }).catch(() => {});
  });
}

export function hasClientVoiceKeys(
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
) {
  return Boolean(
    env.NEXT_PUBLIC_VAPI_PUBLIC_KEY?.trim() && env.NEXT_PUBLIC_VAPI_ASSISTANT_ID?.trim(),
  );
}

export function VoiceChat({
  history,
  nextTurnIndex,
  disabled = false,
  createProvider = createVapiProvider,
  onStart,
  onLiveTurns,
  onEnd,
  onFallback,
}: VoiceChatProps) {
  const explainerId = useId();
  const widgetRef = useRef<HTMLDivElement>(null);
  const providerRef = useRef<VoiceProvider | null>(null);
  const bubblesRef = useRef<VoiceBubble[]>([]);
  const persistedCount = useRef(0);
  const statusRef = useRef<VoiceStatus>("idle");
  const [enabled, setEnabled] = useState(false);
  const [maxSeconds, setMaxSeconds] = useState(300);
  const [explainerOpen, setExplainerOpen] = useState(false);
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [busy, setBusy] = useState(false);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
  const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY?.trim() ?? "";
  const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID?.trim() ?? "";

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (!hasClientVoiceKeys()) return;
    let cancelled = false;
    void fetch("/api/voice/session")
      .then(async (response) => {
        const payload = (await response.json()) as SessionPayload;
        if (cancelled) return;
        setEnabled(Boolean(payload.enabled));
        if (typeof payload.maxSeconds === "number") setMaxSeconds(payload.maxSeconds);
      })
      .catch(() => {
        if (!cancelled) setEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!explainerOpen || !siteKey || !widgetRef.current) return;
    const w = window as unknown as {
      turnstile?: {
        render: (el: HTMLElement, opts: { sitekey: string }) => string;
        remove: (id?: string) => void;
      };
    };
    let widgetId = "";
    function renderWidget() {
      if (!widgetRef.current || !w.turnstile) return;
      widgetId = w.turnstile.render(widgetRef.current, { sitekey: siteKey });
    }
    if (w.turnstile) {
      renderWidget();
      return () => {
        if (widgetId) w.turnstile?.remove(widgetId);
      };
    }
    const existing = document.querySelector<HTMLScriptElement>(
      "script[data-storentech-turnstile]",
    );
    if (existing) {
      existing.addEventListener("load", renderWidget);
      return () => existing.removeEventListener("load", renderWidget);
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.dataset.storentechTurnstile = "true";
    script.addEventListener("load", renderWidget);
    document.head.appendChild(script);
    return () => {
      script.removeEventListener("load", renderWidget);
      if (widgetId) w.turnstile?.remove(widgetId);
    };
  }, [explainerOpen, siteKey]);

  useEffect(() => {
    return () => {
      void providerRef.current?.stop();
    };
  }, []);

  const startedRef = useRef(false);

  function fail(code: string) {
    void providerRef.current?.stop().catch(() => {});
    providerRef.current = null;
    setStatus("idle");
    setBusy(false);
    setExplainerOpen(false);
    setMuted(false);
    if (startedRef.current) onEnd();
    startedRef.current = false;
    onFallback(fallbackForVoiceError(code));
  }

  function applyTranscript(event: TranscriptEvent) {
    const nextEvent =
      event.role === "assistant"
        ? { ...event, text: filterDisplayedVoiceTranscript(event.text) }
        : event;
    const next = mergeTranscript(bubblesRef.current, nextEvent);
    bubblesRef.current = next;
    onLiveTurns(bubblesToTurns(next));
    const { pairs } = pairFinalTurns(next);
    if (pairs.length > persistedCount.current) {
      persistPairs(pairs.slice(persistedCount.current), nextTurnIndex + persistedCount.current, visitorChatContext());
      persistedCount.current = pairs.length;
    }
  }

  async function beginCall(turnstileToken: string) {
    if (!hasWebRtcSupport()) {
      fail("no_webrtc");
      return;
    }
    try {
      await unlockAudioPlayback();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch (error) {
      fail(classifyVoiceError(error).code);
      return;
    }
    const visitorId = getOrCreateVoiceVisitorId();
    const ctx = visitorChatContext();
    let approved: SessionPayload;
    try {
      const response = await fetch("/api/voice/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...ctx,
          visitorId,
          turnstileToken,
        }),
      });
      approved = (await response.json()) as SessionPayload;
      if (!response.ok || !approved.ok) {
        fail(approved.error === "cap" ? "cap" : "provider");
        return;
      }
    } catch {
      fail("network");
      return;
    }

    const seconds = approved.maxSeconds ?? maxSeconds;
    bubblesRef.current = [];
    persistedCount.current = 0;
    startedRef.current = true;
    onStart();
    setStatus("connecting");
    setBusy(true);

    const provider = createProvider({
      publicKey,
      assistantId,
      handlers: {
        onTranscript: applyTranscript,
        onSpeaking: (speaking) => {
          setStatus(speaking ? "speaking" : "listening");
        },
        onVolume: setVolume,
        onStatus: (next) => {
          setStatus(next);
          if (next === "ended") {
            setBusy(false);
            setMuted(false);
            providerRef.current = null;
            startedRef.current = false;
            onEnd();
          }
        },
        onError: (error) => fail(error.code),
        onEnd: () => {
          setBusy(false);
          setMuted(false);
          setStatus("idle");
          providerRef.current = null;
          startedRef.current = false;
          onEnd();
        },
      },
    });
    providerRef.current = provider;
    try {
      await provider.start({
        maxDurationSeconds: seconds,
        variableValues: {
          channel: "website",
          surface: "website_chat",
          textChatSoFar: formatTextChatSoFar(history),
        },
        assistantOverrides: {
          model: {
            messages: [{ role: "system", content: VOICE_CHAT_INSTRUCTIONS }],
          },
        },
      });
    } catch (error) {
      const code =
        error && typeof error === "object" && "code" in error
          ? String((error as { code?: string }).code)
          : "provider";
      fail(code);
    }
  }

  async function onConfirmExplainer() {
    const token =
      widgetRef.current
        ?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          "[name='cf-turnstile-response']",
        )
        ?.value?.trim() ?? "";
    setExplainerOpen(false);
    await beginCall(token);
  }

  async function onMicClick() {
    if (disabled || busy || status === "connecting" || status === "listening" || status === "speaking") {
      return;
    }
    setExplainerOpen(true);
  }

  async function onStop() {
    await providerRef.current?.stop();
    providerRef.current = null;
    setBusy(false);
    setMuted(false);
    setStatus("idle");
    startedRef.current = false;
    onEnd();
  }

  function onMuteToggle() {
    const next = !muted;
    setMuted(next);
    providerRef.current?.mute(next);
  }

  if (!hasClientVoiceKeys() || !enabled) return null;

  const live = status === "connecting" || status === "listening" || status === "speaking";
  const statusLabel =
    status === "connecting"
      ? VOICE_COPY.connecting
      : status === "speaking"
        ? VOICE_COPY.speaking
        : muted
          ? VOICE_COPY.muted
          : VOICE_COPY.listening;
  const level = Math.round(Math.min(1, Math.max(0, volume)) * 100);

  return (
    <>
      {explainerOpen ? (
        <div
          className={styles.voiceExplainer}
          role="dialog"
          aria-modal="true"
          aria-labelledby={explainerId}
        >
          <p id={explainerId} className={styles.voiceExplainerTitle}>
            {VOICE_COPY.explainerTitle}
          </p>
          <p className={styles.voiceExplainerBody}>
            {VOICE_COPY.explainerBody}{" "}
            <Link href="/privacy">{VOICE_COPY.privacyLinkLabel}</Link>
          </p>
          {siteKey ? <div ref={widgetRef} className={styles.turnstile} /> : null}
          <div className={styles.voiceExplainerActions}>
            <button type="button" className={styles.submit} onClick={() => void onConfirmExplainer()}>
              {VOICE_COPY.continue}
            </button>
            <button
              type="button"
              className={styles.chip}
              onClick={() => setExplainerOpen(false)}
            >
              {VOICE_COPY.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {live ? (
        <div className={styles.voiceLive} role="status" aria-live="polite">
          <span
            className={styles.voiceMeter}
            data-status={status}
            style={{ ["--voice-level" as string]: `${level}%` }}
            aria-hidden="true"
          />
          <span className={styles.voiceStatusLabel}>{statusLabel}</span>
          <button
            type="button"
            className={styles.voiceControl}
            onClick={onMuteToggle}
            aria-pressed={muted}
          >
            {muted ? VOICE_COPY.unmute : VOICE_COPY.mute}
          </button>
          <button type="button" className={styles.voiceControl} onClick={() => void onStop()}>
            {VOICE_COPY.endCall}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={styles.micButton}
          onClick={() => void onMicClick()}
          disabled={disabled}
          aria-label={VOICE_COPY.buttonLabel}
          title={VOICE_COPY.buttonLabel}
        >
          <span className={styles.micGlyph} aria-hidden="true" />
          {VOICE_COPY.buttonLabel}
        </button>
      )}
    </>
  );
}
