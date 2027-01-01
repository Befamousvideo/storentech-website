import { afterEach, describe, expect, it, vi } from "vitest";

const createGateway = vi.fn();
const streamText = vi.fn();

vi.mock("ai", () => ({
  createGateway: (...args: unknown[]) => createGateway(...args),
  streamText: (...args: unknown[]) => streamText(...args),
}));

import {
  CHAT_CACHE_SESSION,
  CHAT_GATEWAY_SEED,
  CHAT_GATEWAY_TEMPERATURE,
  CHAT_GATEWAY_TIMEOUT_MS,
  CHAT_MAX_OUTPUT_TOKENS,
  CHAT_MAX_RETRIES,
  completeWithGateway,
  streamWithGateway,
} from "@/lib/chat/gateway";

async function* textChunks(parts: string[]) {
  for (const part of parts) yield part;
}

describe("completeWithGateway", () => {
  afterEach(() => {
    createGateway.mockReset();
    streamText.mockReset();
  });

  it("streams through the request credential with a short retry budget", async () => {
    const provider = vi.fn((id: string) => ({ id }));
    createGateway.mockReturnValue(provider);
    streamText.mockReturnValue({
      textStream: textChunks(["hello from ", "gateway"]),
    });

    const onFirstToken = vi.fn();
    const text = await completeWithGateway({
      instructions: "Stay on reviewed facts.",
      messages: [{ role: "user", content: "What is an AI Opportunity Map?" }],
      apiKey: "preview-oidc",
      onFirstToken,
    });

    expect(createGateway).toHaveBeenCalledWith({ apiKey: "preview-oidc" });
    expect(provider).toHaveBeenCalled();
    expect(streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS,
        temperature: CHAT_GATEWAY_TEMPERATURE,
        seed: CHAT_GATEWAY_SEED,
        maxRetries: CHAT_MAX_RETRIES,
        headers: { "x-session-affinity": CHAT_CACHE_SESSION },
        providerOptions: { gateway: { caching: "auto" } },
      }),
    );
    expect(CHAT_GATEWAY_TEMPERATURE).toBe(0);
    expect(CHAT_MAX_OUTPUT_TOKENS).toBe(200);
    expect(CHAT_MAX_RETRIES).toBe(0);
    expect(CHAT_GATEWAY_TIMEOUT_MS).toBe(8_000);
    expect(onFirstToken).toHaveBeenCalledTimes(1);
    expect(text).toBe("hello from gateway");
  });

  it("stops the stream when onDelta returns false", async () => {
    const provider = vi.fn((id: string) => ({ id }));
    createGateway.mockReturnValue(provider);
    streamText.mockReturnValue({
      textStream: textChunks(["Hello. ", "Banned free trial. ", "More."]),
    });

    const deltas: string[] = [];
    const result = await streamWithGateway({
      instructions: "Stay on reviewed facts.",
      messages: [{ role: "user", content: "Hi" }],
      apiKey: "preview-oidc",
      onDelta: (delta) => {
        deltas.push(delta);
        return !delta.includes("Banned");
      },
    });

    expect(deltas).toEqual(["Hello. ", "Banned free trial. "]);
    expect(result.text).toBe("Hello. Banned free trial. ");
    expect(result.retries).toBe(0);
    expect(result.ttftMs).not.toBeNull();
  });
});
