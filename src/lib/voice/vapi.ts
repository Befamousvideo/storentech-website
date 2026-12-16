import type { VoiceStartOptions, VoiceProvider, VoiceProviderHandlers } from "@/lib/voice/types";
import { classifyVoiceError, hasWebRtcSupport, markAudioPlaysInline } from "@/lib/voice/capabilities";

export type VapiLike = {
  start: (
    assistant: string | Record<string, unknown>,
    assistantOverrides?: Record<string, unknown>,
  ) => Promise<unknown>;
  stop: () => Promise<void> | void;
  setMuted: (muted: boolean) => void;
  on: (event: string, listener: (...args: unknown[]) => void) => unknown;
  send?: (message: { type: string; message?: unknown }) => void;
};

export type CreateVapiClient = (publicKey: string) => VapiLike | Promise<VapiLike>;

async function defaultCreateClient(publicKey: string): Promise<VapiLike> {
  const mod = await import("@vapi-ai/web");
  const Vapi = mod.default;
  return new Vapi(publicKey) as unknown as VapiLike;
}

function asTranscript(message: unknown): {
  text: string;
  isFinal: boolean;
  role: "user" | "assistant";
} | null {
  if (!message || typeof message !== "object") return null;
  const row = message as Record<string, unknown>;
  if (row.type !== "transcript") return null;
  const text = typeof row.transcript === "string" ? row.transcript : "";
  if (!text.trim()) return null;
  const role = row.role === "assistant" ? "assistant" : "user";
  const kind = typeof row.transcriptType === "string" ? row.transcriptType : "";
  const isFinal = kind === "final" || kind === "end" || row.isFinal === true;
  return { text, isFinal, role };
}

function asError(error: unknown) {
  return classifyVoiceError(error);
}

export function createVapiProvider(input: {
  publicKey: string;
  assistantId: string;
  handlers?: VoiceProviderHandlers;
  createClient?: CreateVapiClient;
}): VoiceProvider {
  const handlers = input.handlers ?? {};
  let client: VapiLike | null = null;
  let muted = false;
  let started = false;

  function bind(next: VapiLike) {
    next.on("call-start", () => {
      started = true;
      handlers.onStatus?.("listening");
    });
    next.on("speech-start", () => {
      handlers.onSpeaking?.(true);
      handlers.onStatus?.("speaking");
    });
    next.on("speech-end", () => {
      handlers.onSpeaking?.(false);
      if (started) handlers.onStatus?.("listening");
    });
    next.on("volume-level", (level: unknown) => {
      handlers.onVolume?.(typeof level === "number" ? Math.min(1, Math.max(0, level)) : 0);
    });
    next.on("audio", (player: unknown) => {
      if (player && typeof player === "object") {
        markAudioPlaysInline(player as HTMLAudioElement);
      }
    });
    next.on("message", (message: unknown) => {
      const event = asTranscript(message);
      if (event) handlers.onTranscript?.(event);
    });
    next.on("error", (error: unknown) => {
      handlers.onError?.(asError(error));
    });
    next.on("call-end", () => {
      started = false;
      handlers.onSpeaking?.(false);
      handlers.onStatus?.("ended");
      handlers.onEnd?.();
    });
    next.on("call-start-failed", (event: unknown) => {
      handlers.onError?.(asError(event));
    });
  }

  return {
    async start(options: VoiceStartOptions = {}) {
      if (!hasWebRtcSupport()) {
        const error = { code: "no_webrtc" as const, message: "WebRTC is not available" };
        handlers.onError?.(error);
        throw Object.assign(new Error(error.message), { code: error.code });
      }
      handlers.onStatus?.("connecting");
      const next = await (input.createClient ?? defaultCreateClient)(input.publicKey);
      client = next;
      bind(next);
      // Restricted public keys accept only variableValues in assistantOverrides.
      // Transient assistants already carry maxDurationSeconds / recording / tools.
      const overrides: Record<string, unknown> = {};
      if (options.variableValues) {
        overrides.variableValues = { ...options.variableValues };
      }
      try {
        if (options.assistant) {
          await next.start(options.assistant, overrides);
        } else {
          await next.start(input.assistantId, overrides);
        }
        if (options.contextMessage && next.send) {
          next.send({
            type: "add-message",
            message: { role: "system", content: options.contextMessage },
          });
        }
        if (options.muted) {
          muted = true;
          next.setMuted(true);
        }
      } catch (error) {
        const classified = asError(error);
        handlers.onError?.(classified);
        throw error;
      }
    },
    async stop() {
      const current = client;
      client = null;
      started = false;
      muted = false;
      if (current) await current.stop();
      handlers.onStatus?.("ended");
      handlers.onEnd?.();
    },
    mute(nextMuted: boolean) {
      muted = nextMuted;
      client?.setMuted(nextMuted);
    },
    isMuted() {
      return muted;
    },
  };
}
