import { beforeEach, describe, expect, it, vi } from "vitest";
import { createVapiProvider, type VapiLike } from "@/lib/voice/vapi";
import type { TranscriptEvent, VoiceError, VoiceStatus } from "@/lib/voice/types";

function mockClient() {
  const listeners = new Map<string, Array<(...args: unknown[]) => void>>();
  const client: VapiLike & {
    emit: (event: string, ...args: unknown[]) => void;
  } = {
    start: vi.fn(async () => null),
    stop: vi.fn(async () => undefined),
    setMuted: vi.fn(),
    on: vi.fn((event: string, listener: (...args: unknown[]) => void) => {
      const list = listeners.get(event) ?? [];
      list.push(listener as (...args: unknown[]) => void);
      listeners.set(event, list);
      return client;
    }),
    emit(event: string, ...args: unknown[]) {
      for (const listener of listeners.get(event) ?? []) listener(...args);
    },
  };
  return client;
}

describe("Vapi voice provider adapter", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "RTCPeerConnection",
      function RTCPeerConnection() {
        return {};
      },
    );
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn() },
    });
  });

  it("starts with assistant overrides, streams transcripts, and mutes", async () => {
    const client = mockClient();
    const transcripts: TranscriptEvent[] = [];
    const statuses: VoiceStatus[] = [];
    const speaking: boolean[] = [];
    const provider = createVapiProvider({
      publicKey: "pk_test",
      assistantId: "asst_test",
      createClient: () => client,
      handlers: {
        onTranscript: (event) => transcripts.push(event),
        onStatus: (status) => statuses.push(status),
        onSpeaking: (value) => speaking.push(value),
      },
    });

    client.send = vi.fn();
    await provider.start({
      maxDurationSeconds: 180,
      variableValues: { channel: "website", textChatSoFar: "Visitor: hello" },
      contextMessage: "You are on a website chat.",
    });
    expect(client.start).toHaveBeenCalledWith("asst_test", {
      maxDurationSeconds: 180,
      variableValues: { channel: "website", textChatSoFar: "Visitor: hello" },
    });
    expect(client.send).toHaveBeenCalledWith({
      type: "add-message",
      message: { role: "system", content: "You are on a website chat." },
    });
    expect(statuses).toContain("connecting");

    client.emit("call-start");
    expect(statuses).toContain("listening");

    client.emit("message", {
      type: "transcript",
      role: "user",
      transcriptType: "partial",
      transcript: "missed calls",
    });
    client.emit("message", {
      type: "transcript",
      role: "user",
      transcriptType: "final",
      transcript: "missed calls after hours",
    });
    client.emit("speech-start");
    client.emit("message", {
      type: "transcript",
      role: "assistant",
      transcriptType: "final",
      transcript: "That is a common leak.",
    });
    client.emit("speech-end");

    expect(transcripts).toEqual([
      { role: "user", isFinal: false, text: "missed calls" },
      { role: "user", isFinal: true, text: "missed calls after hours" },
      { role: "assistant", isFinal: true, text: "That is a common leak." },
    ]);
    expect(speaking).toEqual([true, false]);

    provider.mute(true);
    expect(client.setMuted).toHaveBeenCalledWith(true);
    expect(provider.isMuted()).toBe(true);

    await provider.stop();
    expect(client.stop).toHaveBeenCalled();
    expect(statuses.at(-1)).toBe("ended");
  });

  it("reports provider errors from the client", async () => {
    const client = mockClient();
    const errors: VoiceError[] = [];
    const provider = createVapiProvider({
      publicKey: "pk_test",
      assistantId: "asst_test",
      createClient: () => client,
      handlers: { onError: (error) => errors.push(error) },
    });
    await provider.start();
    client.emit("error", new Error("ICE connection failed"));
    expect(errors[0]?.code).toBe("network");
  });
});
