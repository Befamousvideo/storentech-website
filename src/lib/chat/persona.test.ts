import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import { hasDisallowedPersonName } from "@/lib/chat/closing";
import { filterReply } from "@/lib/chat/guardrails";
import { CHAT_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";
import {
  CHAT_PERSONA,
  isPersonaChromeText,
} from "@/lib/chat/persona";

describe("CHAT_PERSONA", () => {
  it("defaults to Sarah in the header and greeting chrome", () => {
    expect(CHAT_PERSONA.name).toBe("Sarah");
    expect(CHAT_PERSONA.avatarSrc).toBe("/chat-assistant.svg");
    expect(CHAT_PERSONA.avatarAlt).toMatch(/Sarah/i);
    expect(CHAT_PERSONA.greeting.toLowerCase()).toContain("hi");
    expect(CHAT_PERSONA.greeting).toContain("Sarah");
    expect(CHAT_PERSONA.greeting).toMatch(/StorenTech's AI assistant/);
    expect(CHAT_PERSONA.avatarAlt).toMatch(/AI assistant named Sarah/);
    expect(CHAT_PERSONA.greeting).toContain(CHAT_PERSONA.name);
    expect(leftoverFree(CHAT_PERSONA.greeting)).toBeNull();
    expect(CHAT_PERSONA.greeting).not.toMatch(/\bfree\b/i);
    expect(CHAT_PERSONA.greeting).not.toMatch(/\b(Mary|Vince)\b/);
  });

  it("allows Sarah in header and greeting chrome only", () => {
    expect(isPersonaChromeText(CHAT_PERSONA.name)).toBe(true);
    expect(isPersonaChromeText(CHAT_PERSONA.roleLine)).toBe(true);
    expect(isPersonaChromeText(CHAT_PERSONA.greeting)).toBe(true);
    expect(hasDisallowedPersonName(CHAT_PERSONA.greeting)).toBe(false);
    expect(isPersonaChromeText("Ask Sarah for a callback.")).toBe(false);
    expect(hasDisallowedPersonName("Ask Sarah for a callback.")).toBe(true);
    expect(hasDisallowedPersonName("Talk it through with Mary.")).toBe(true);
    expect(hasDisallowedPersonName("Ask Vince next.")).toBe(true);
  });

  it("strips other person names and phone numbers from replies", () => {
    const named = filterReply(
      "There is no published generic timeline. We can talk through timing with Sarah.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(named).not.toMatch(/\bSarah\b/i);
    expect(named).not.toMatch(/\bMary\b/i);
    expect(named).not.toMatch(/\bVince\b/i);

    const phone = filterReply(
      "Call 714-613-8557 or +1 (714) 613-8557 and ask for Sarah.",
      CHAT_KNOWLEDGE_BASE,
    );
    expect(phone).not.toMatch(/714/);
    expect(phone).not.toContain("tel:");
    expect(phone).not.toMatch(/\bSarah\b/i);
  });
});
