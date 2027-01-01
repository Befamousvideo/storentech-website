import { describe, expect, it } from "vitest";
import {
  CHAT_HISTORY_MAX_CHARS,
  CHAT_HISTORY_MAX_MESSAGES,
  trimConversationHistory,
} from "@/lib/chat/history";

describe("trimConversationHistory", () => {
  it("keeps the latest user turn and caps older turns", () => {
    const messages = Array.from({ length: 20 }, (_, index) => ({
      role: index % 2 === 0 ? ("user" as const) : ("assistant" as const),
      content: `turn ${index} ${"x".repeat(200)}`,
    }));
    const trimmed = trimConversationHistory(messages);
    expect(trimmed.length).toBeLessThanOrEqual(CHAT_HISTORY_MAX_MESSAGES);
    expect(trimmed.at(-1)?.content).toBe(messages.at(-1)?.content);
    const priorChars = trimmed.slice(0, -1).reduce((sum, row) => sum + row.content.length, 0);
    expect(priorChars).toBeLessThanOrEqual(CHAT_HISTORY_MAX_CHARS);
  });
});
