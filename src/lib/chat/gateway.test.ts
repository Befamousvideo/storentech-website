import { afterEach, describe, expect, it, vi } from "vitest";

const createGateway = vi.fn();
const generateText = vi.fn();

vi.mock("ai", () => ({
  createGateway: (...args: unknown[]) => createGateway(...args),
  generateText: (...args: unknown[]) => generateText(...args),
}));

import { CHAT_MAX_OUTPUT_TOKENS, completeWithGateway } from "@/lib/chat/gateway";

describe("completeWithGateway", () => {
  afterEach(() => {
    createGateway.mockReset();
    generateText.mockReset();
  });

  it("passes the request credential to createGateway", async () => {
    const provider = vi.fn((id: string) => ({ id }));
    createGateway.mockReturnValue(provider);
    generateText.mockResolvedValue({ text: "hello from gateway" });

    const text = await completeWithGateway({
      instructions: "Stay on reviewed facts.",
      messages: [{ role: "user", content: "What is an AI Opportunity Map?" }],
      apiKey: "preview-oidc",
    });

    expect(createGateway).toHaveBeenCalledWith({ apiKey: "preview-oidc" });
    expect(provider).toHaveBeenCalled();
    expect(generateText).toHaveBeenCalledWith(
      expect.objectContaining({ maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS }),
    );
    expect(CHAT_MAX_OUTPUT_TOKENS).toBeLessThanOrEqual(128);
    expect(text).toBe("hello from gateway");
  });
});
