import {
  classifyVoiceError,
  hasWebRtcSupport,
  markAudioPlaysInline,
} from "@/lib/demo/voice/capabilities";
import type {
  DemoVoiceHandlers,
  DemoVoiceProvider,
  DemoVoiceStartOptions,
} from "@/lib/demo/voice/types";

export type DemoVapiLike = {
  start: (
    assistant: string,
    assistantOverrides?: Record<string, unknown>,
  ) => Promise<unknown>;
  stop: () => Promise<void> | void;
  on: (event: string, listener: (...args: unknown[]) => void) => unknown;
};

export type CreateDemoVapiClient = (
  publicKey: string,
) => DemoVapiLike | Promise<DemoVapiLike>;

async function defaultCreateClient(publicKey: string): Promise<DemoVapiLike> {
  const mod = await import("@vapi-ai/web");
  const Vapi = mod.default;
  return new Vapi(publicKey) as unknown as DemoVapiLike;
}

/**
 * Web-only Vapi adapter for postcard demos.
 * Restricted public keys accept only variableValues in assistantOverrides.
 */
export function createDemoVapiProvider(input: {
  publicKey: string;
  assistantId: string;
  handlers?: DemoVoiceHandlers;
  createClient?: CreateDemoVapiClient;
}): DemoVoiceProvider {
  const handlers = input.handlers ?? {};
  let client: DemoVapiLike | null = null;
  let started = false;

  function bind(next: DemoVapiLike) {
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
    next.on("audio", (player: unknown) => {
      if (player && typeof player === "object") {
        markAudioPlaysInline(player as HTMLAudioElement);
      }
    });
    next.on("error", (error: unknown) => {
      handlers.onError?.(classifyVoiceError(error));
    });
    next.on("call-end", () => {
      started = false;
      handlers.onSpeaking?.(false);
      handlers.onStatus?.("ended");
      handlers.onEnd?.();
    });
    next.on("call-start-failed", (event: unknown) => {
      handlers.onError?.(classifyVoiceError(event));
    });
  }

  return {
    async start(options: DemoVoiceStartOptions = {}) {
      if (!hasWebRtcSupport()) {
        const error = {
          code: "no_webrtc" as const,
          message: "This browser cannot run a voice demo.",
        };
        handlers.onError?.(error);
        throw Object.assign(new Error(error.message), { code: error.code });
      }
      handlers.onStatus?.("connecting");
      const next = await (input.createClient ?? defaultCreateClient)(
        input.publicKey,
      );
      client = next;
      bind(next);
      const overrides: Record<string, unknown> = {};
      if (options.variableValues) {
        overrides.variableValues = { ...options.variableValues };
      }
      try {
        await next.start(input.assistantId, overrides);
      } catch (error) {
        handlers.onError?.(classifyVoiceError(error));
        throw error;
      }
    },
    async stop() {
      const current = client;
      client = null;
      started = false;
      if (current) await current.stop();
      handlers.onStatus?.("ended");
      handlers.onEnd?.();
    },
  };
}
