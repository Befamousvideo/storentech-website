import { describe, expect, it } from "vitest";
import {
  AI_CHAT_DISCLAIMER,
  FAQ_CHAT_DISCLAIMER,
  chatDisclaimer,
} from "@/lib/chat/disclaimer";

describe("chat disclaimer", () => {
  it("keeps the scripted FAQ disclaimer until a mode:ai reply", () => {
    expect(chatDisclaimer(undefined)).toBe(FAQ_CHAT_DISCLAIMER);
    expect(chatDisclaimer(null)).toBe(FAQ_CHAT_DISCLAIMER);
    expect(chatDisclaimer("faq")).toBe(FAQ_CHAT_DISCLAIMER);
    expect(FAQ_CHAT_DISCLAIMER).toMatch(/not live generative AI/i);
  });

  it("uses the AI disclaimer only after a mode:ai reply", () => {
    expect(chatDisclaimer("ai")).toBe(AI_CHAT_DISCLAIMER);
    expect(AI_CHAT_DISCLAIMER).toMatch(/grounded on reviewed/i);
    expect(AI_CHAT_DISCLAIMER).not.toMatch(/not live generative AI/i);
  });
});
