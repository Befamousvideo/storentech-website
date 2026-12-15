import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import { hasDisallowedPersonName } from "@/lib/chat/closing";
import {
  CHAT_PERSONA,
  isPersonaChromeText,
  isUnapprovedPersonaName,
  PERSONA_NAME_UNAPPROVED,
} from "@/lib/chat/persona";

describe("CHAT_PERSONA", () => {
  it("is a one-object swap with an illustrated avatar and a warm greeting", () => {
    expect(CHAT_PERSONA.name).toBe("StorenTech assistant");
    expect(CHAT_PERSONA.name).not.toBe(PERSONA_NAME_UNAPPROVED);
    expect(isUnapprovedPersonaName(CHAT_PERSONA.name)).toBe(false);
    expect(CHAT_PERSONA.avatarSrc).toBe("/chat-assistant.svg");
    expect(CHAT_PERSONA.greeting.toLowerCase()).toContain("hi");
    expect(CHAT_PERSONA.greeting).toContain(CHAT_PERSONA.name);
    expect(leftoverFree(CHAT_PERSONA.greeting)).toBeNull();
    expect(CHAT_PERSONA.greeting).not.toMatch(/\bfree\b/i);
    expect(CHAT_PERSONA.greeting).not.toMatch(/\b(Sarah|Mary|Vince)\b/);
  });

  it("allows the configured name in header and greeting chrome only", () => {
    expect(isPersonaChromeText(CHAT_PERSONA.name)).toBe(true);
    expect(isPersonaChromeText(CHAT_PERSONA.roleLine)).toBe(true);
    expect(isPersonaChromeText(CHAT_PERSONA.greeting)).toBe(true);
    expect(hasDisallowedPersonName(CHAT_PERSONA.greeting)).toBe(false);
    expect(isPersonaChromeText("Ask Sarah for a callback.")).toBe(false);
    expect(hasDisallowedPersonName("Ask Sarah for a callback.")).toBe(true);
    expect(hasDisallowedPersonName("Call 714-613-8557.")).toBe(false);
  });
});
