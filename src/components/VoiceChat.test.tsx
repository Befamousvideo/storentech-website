import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import { VOICE_COPY } from "@/lib/voice-chat/copy";
import { VoiceChat } from "@/components/VoiceChat";
import type { VoiceProvider, VoiceProviderHandlers } from "@/lib/voice";

function mockMedia() {
  vi.stubGlobal(
    "RTCPeerConnection",
    function RTCPeerConnection() {
      return {};
    },
  );
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: {
      getUserMedia: vi.fn(async () => ({
        getTracks: () => [{ stop: vi.fn() }],
      })),
    },
  });
}

describe("VoiceChat", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_VAPI_PUBLIC_KEY", "pk_test");
    vi.stubEnv("NEXT_PUBLIC_VAPI_ASSISTANT_ID", "asst_test");
    mockMedia();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("hides the mic when the session route is disabled", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ ok: true, enabled: false, maxSeconds: 300 }),
      ),
    );
    render(
      <VoiceChat
        history={[]}
        nextTurnIndex={1}
        onStart={() => {}}
        onLiveTurns={() => {}}
        onEnd={() => {}}
        onFallback={() => {}}
      />,
    );
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith("/api/voice/session");
    });
    expect(screen.queryByRole("button", { name: "Talk to Sarah" })).not.toBeInTheDocument();
  });

  it("shows the explainer, then streams voice turns into the same thread", async () => {
    let handlers: VoiceProviderHandlers | undefined;
    const start = vi.fn(async () => {
      handlers?.onStatus?.("listening");
      handlers?.onTranscript?.({
        role: "user",
        text: "missed calls after hours",
        isFinal: true,
      });
      handlers?.onTranscript?.({
        role: "assistant",
        text: "That is a common leak.",
        isFinal: true,
      });
    });
    const provider: VoiceProvider = {
      start,
      stop: vi.fn(async () => undefined),
      mute: vi.fn(),
      isMuted: () => false,
    };
    const assistant = {
      name: "Sarah website",
      tools: [],
      artifactPlan: { recordingEnabled: false, videoRecordingEnabled: false },
      voice: { provider: "11labs", model: "eleven_v4_turbo" },
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/voice/session" && init?.method === "POST") {
        return Response.json({
          ok: true,
          enabled: true,
          maxSeconds: 300,
          jwt: "aaa.bbb.ccc",
          turnToken: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee.1.sig",
          assistant,
        });
      }
      if (url === "/api/voice/turn") {
        return Response.json({ ok: true });
      }
      return Response.json({ ok: true, enabled: true, maxSeconds: 300 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const live: unknown[] = [];
    const user = userEvent.setup();
    render(
      <VoiceChat
        history={[{ role: "helper", text: "Hi, I'm Sarah, StorenTech's AI assistant." }]}
        nextTurnIndex={1}
        createProvider={(input) => {
          handlers = input.handlers;
          return provider;
        }}
        onStart={() => {}}
        onLiveTurns={(turns) => live.push(...turns)}
        onEnd={() => {}}
        onFallback={() => {}}
      />,
    );

    expect(await screen.findByRole("button", { name: "Talk to Sarah" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Talk to Sarah" }));
    expect(screen.getByRole("dialog", { name: "Talk to Sarah" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Talk to Sarah" }).textContent).toMatch(
      /Your voice is sent to our voice provider, Vapi/,
    );
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    expect(leftoverFree(screen.getByRole("dialog", { name: "Talk to Sarah" }).textContent ?? "")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(start).toHaveBeenCalled());
    expect(start).toHaveBeenCalledWith(
      expect.objectContaining({
        assistant,
        variableValues: expect.objectContaining({ channel: "website" }),
      }),
    );
    expect(start).toHaveBeenCalledWith(
      expect.not.objectContaining({
        assistantOverrides: expect.anything(),
        maxDurationSeconds: expect.anything(),
      }),
    );
    expect(live.some((row) => (row as { text: string }).text === "missed calls after hours")).toBe(
      true,
    );
    expect(live.some((row) => (row as { text: string }).text === "That is a common leak.")).toBe(
      true,
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/voice/turn",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("\"turnToken\":\"eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee.1.sig\""),
      }),
    );
    expect(await screen.findByText("Listening")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "End voice" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mute microphone" })).toBeInTheDocument();
  });

  it("starts a transient website assistant when the session returns a JWT", async () => {
    const start = vi.fn(async () => undefined);
    const provider: VoiceProvider = {
      start,
      stop: vi.fn(async () => undefined),
      mute: vi.fn(),
      isMuted: () => false,
    };
    const assistant = {
      name: "Sarah website",
      tools: [],
      artifactPlan: { recordingEnabled: false, videoRecordingEnabled: false },
      voice: { provider: "11labs", model: "eleven_v4_turbo" },
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/voice/session" && init?.method === "POST") {
        return Response.json({
          ok: true,
          enabled: true,
          maxSeconds: 300,
          jwt: "aaa.bbb.ccc",
          turnToken: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee.1.sig",
          assistant,
        });
      }
      return Response.json({ ok: true, enabled: true, maxSeconds: 300 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(
      <VoiceChat
        history={[]}
        nextTurnIndex={1}
        createProvider={() => provider}
        onStart={() => {}}
        onLiveTurns={() => {}}
        onEnd={() => {}}
        onFallback={() => {}}
      />,
    );
    expect(await screen.findByRole("button", { name: "Talk to Sarah" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Talk to Sarah" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(start).toHaveBeenCalled());
    expect(start).toHaveBeenCalledWith(
      expect.objectContaining({
        assistant,
        variableValues: expect.objectContaining({ channel: "website" }),
      }),
    );
    expect(start).toHaveBeenCalledWith(
      expect.not.objectContaining({ assistantOverrides: expect.anything() }),
    );
  });

  it("falls back to text when the daily cap is hit", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input) === "/api/voice/session" && init?.method === "POST") {
        return Response.json({ ok: false, error: "cap", reason: "visitor" }, { status: 429 });
      }
      return Response.json({ ok: true, enabled: true, maxSeconds: 300 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const fallbacks: string[] = [];
    const user = userEvent.setup();
    render(
      <VoiceChat
        history={[]}
        nextTurnIndex={1}
        createProvider={() => {
          throw new Error("should not start");
        }}
        onStart={() => {}}
        onLiveTurns={() => {}}
        onEnd={() => {}}
        onFallback={(text) => fallbacks.push(text)}
      />,
    );
    await user.click(await screen.findByRole("button", { name: "Talk to Sarah" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(fallbacks[0]).toBe(VOICE_COPY.fallbackCap));
    expect(leftoverFree(fallbacks[0] ?? "")).toBeNull();
  });

  it("falls back when the microphone is blocked", async () => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getUserMedia: vi.fn(async () => {
          throw new DOMException("denied", "NotAllowedError");
        }),
      },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ ok: true, enabled: true, maxSeconds: 300 })),
    );
    const fallbacks: string[] = [];
    const user = userEvent.setup();
    render(
      <VoiceChat
        history={[]}
        nextTurnIndex={1}
        onStart={() => {}}
        onLiveTurns={() => {}}
        onEnd={() => {}}
        onFallback={(text) => fallbacks.push(text)}
      />,
    );
    await user.click(await screen.findByRole("button", { name: "Talk to Sarah" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(fallbacks[0]).toBe(VOICE_COPY.fallbackPermission));
  });
});
