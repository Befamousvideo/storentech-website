"use client";

import { useEffect, useRef, useState } from "react";
import { trackDemoCallEnd, trackDemoCallStart } from "@/lib/demo/analytics";
import {
  DEMO_END_LABEL,
  DEMO_LIMIT_LABEL,
  DEMO_START_LABEL,
  DEMO_TIMER_LABEL,
  DEMO_UNAVAILABLE_LABEL,
  formatDemoTimer,
} from "@/lib/demo/copy";
import type { DemoProspect, DemoVoiceCredentials } from "@/lib/demo/prospects";
import { remainingVisitorPlays, recordVisitorPlay } from "@/lib/demo/visitor-limit";
import { unlockAudioPlayback } from "@/lib/demo/voice/capabilities";
import type {
  DemoVoiceError,
  DemoVoiceProvider,
  DemoVoiceStatus,
} from "@/lib/demo/voice/types";
import { createDemoVapiProvider } from "@/lib/demo/voice/vapi";

function statusLabel(status: DemoVoiceStatus) {
  if (status === "connecting") return "Connecting";
  if (status === "listening") return "Listening";
  if (status === "speaking") return "Speaking";
  if (status === "ended") return "Call ended";
  return "Ready";
}

export function DemoVoiceWidget({
  prospect,
  credentials,
}: {
  prospect: DemoProspect;
  credentials: DemoVoiceCredentials;
}) {
  const [status, setStatus] = useState<DemoVoiceStatus>("idle");
  const [remaining, setRemaining] = useState<number>(
    credentials.maxDurationSeconds,
  );
  const [message, setMessage] = useState<string | null>(
    credentials.available ? null : DEMO_UNAVAILABLE_LABEL,
  );
  const [playsLeft, setPlaysLeft] = useState("");
  const providerRef = useRef<DemoVoiceProvider | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const endedRef = useRef(false);
  const stopCallRef = useRef<() => Promise<void>>(async () => undefined);
  const inCall = status === "connecting" || status === "listening" || status === "speaking";

  useEffect(() => {
    if (!credentials.available) {
      setPlaysLeft(DEMO_UNAVAILABLE_LABEL);
      return;
    }
    setPlaysLeft(String(remainingVisitorPlays(prospect.slug)));
  }, [credentials.available, prospect.slug]);

  useEffect(() => {
    if (!inCall) return;
    const id = window.setInterval(() => {
      const startedAt = startedAtRef.current;
      if (!startedAt) return;
      const elapsed = (Date.now() - startedAt) / 1000;
      const left = credentials.maxDurationSeconds - elapsed;
      setRemaining(left);
      if (left <= 0) {
        void stopCallRef.current();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [credentials.maxDurationSeconds, inCall]);

  async function stopCall() {
    const provider = providerRef.current;
    providerRef.current = null;
    if (provider) {
      try {
        await provider.stop();
      } catch {
        finishCall();
      }
    } else {
      finishCall();
    }
  }
  stopCallRef.current = stopCall;

  function finishCall() {
    if (endedRef.current) return;
    endedRef.current = true;
    const startedAt = startedAtRef.current;
    const duration = startedAt ? (Date.now() - startedAt) / 1000 : 0;
    startedAtRef.current = null;
    setStatus("ended");
    setRemaining(credentials.maxDurationSeconds);
    trackDemoCallEnd(prospect.slug, duration);
  }

  async function startCall() {
    if (!credentials.available || !credentials.publicKey || !credentials.assistantId) {
      setMessage(DEMO_UNAVAILABLE_LABEL);
      return;
    }
    if (remainingVisitorPlays(prospect.slug) <= 0) {
      setMessage(DEMO_LIMIT_LABEL);
      return;
    }

    const play = await requestPlay(prospect.slug);
    if (play === "limit") {
      setMessage(DEMO_LIMIT_LABEL);
      return;
    }
    if (play === "unavailable") {
      setMessage(DEMO_UNAVAILABLE_LABEL);
      return;
    }

    const recorded = recordVisitorPlay(prospect.slug);
    setPlaysLeft(String(recorded.remaining));
    if (!recorded.allowed) {
      setMessage(DEMO_LIMIT_LABEL);
      return;
    }

    endedRef.current = false;
    setMessage(null);
    setRemaining(credentials.maxDurationSeconds);
    await unlockAudioPlayback();

    const provider = createDemoVapiProvider({
      publicKey: credentials.publicKey,
      assistantId: credentials.assistantId,
      handlers: {
        onStatus: (next) => {
          setStatus(next);
          if (next === "listening" && startedAtRef.current === null) {
            startedAtRef.current = Date.now();
            trackDemoCallStart(prospect.slug);
          }
        },
        onError: (error: DemoVoiceError) => {
          setMessage(errorLabel(error));
        },
        onEnd: () => {
          finishCall();
        },
      },
    });
    providerRef.current = provider;
    try {
      await provider.start({
        variableValues: { companyName: prospect.company },
      });
    } catch {
      setMessage("The demo could not start. Try again in a moment.");
      setStatus("idle");
      providerRef.current = null;
    }
  }

  if (!credentials.available) {
    return (
      <div className="postcard-demo-widget">
        <p className="postcard-demo-status" role="status">
          {DEMO_UNAVAILABLE_LABEL}
        </p>
      </div>
    );
  }

  return (
    <div className="postcard-demo-widget">
      <p className="postcard-demo-timer" aria-live="polite">
        <span className="postcard-demo-timer-label">{DEMO_TIMER_LABEL}</span>
        <span className="postcard-demo-timer-value">
          {formatDemoTimer(inCall ? remaining : credentials.maxDurationSeconds)}
        </span>
      </p>
      <p className="postcard-demo-status" role="status">
        {statusLabel(status)}
      </p>
      <div className="btn-row">
        {inCall ? (
          <button type="button" className="btn" onClick={() => void stopCall()}>
            {DEMO_END_LABEL}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-solid postcard-demo-start"
            onClick={() => void startCall()}
          >
            {DEMO_START_LABEL}
          </button>
        )}
      </div>
      {message ? (
        <p className="postcard-demo-message" role="status">
          {message}
        </p>
      ) : null}
      <p className="postcard-demo-limit">Plays left today: {playsLeft}</p>
    </div>
  );
}

function errorLabel(error: DemoVoiceError) {
  if (error.code === "permission_denied") {
    return "Microphone access is needed for this demo.";
  }
  if (error.code === "no_webrtc") {
    return "This browser cannot run a voice demo.";
  }
  return "The demo could not start. Try again in a moment.";
}

async function requestPlay(slug: string) {
  try {
    const response = await fetch("/api/demo/play", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    if (response.status === 429) return "limit";
    if (response.status === 503) return "unavailable";
    if (!response.ok) return "error";
    const body = (await response.json()) as { ok?: boolean; allowed?: boolean };
    if (body.allowed === false) return "limit";
    return "ok";
  } catch {
    return "error";
  }
}
