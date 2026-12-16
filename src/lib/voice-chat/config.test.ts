import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import {
  isVoiceChatEnabled,
  voiceDailySessionCap,
  voiceMaxSeconds,
  voiceVisitorDailyCap,
} from "@/lib/voice-chat/config";
import { fallbackForVoiceError, VOICE_COPY } from "@/lib/voice-chat/copy";

describe("voice chat config", () => {
  it("hides voice unless the flag and JWT creds or a website assistant are set", () => {
    expect(
      isVoiceChatEnabled({
        VOICE_CHAT_ENABLED: "true",
        NEXT_PUBLIC_VAPI_PUBLIC_KEY: "pk",
        NEXT_PUBLIC_VAPI_ASSISTANT_ID: "9e0a6184-ccc7-49d2-9ef0-31acfac1cf59",
      }),
    ).toBe(false);
    expect(
      isVoiceChatEnabled({
        NEXT_PUBLIC_VAPI_PUBLIC_KEY: "pk",
        VAPI_WEBSITE_ASSISTANT_ID: "asst-web",
      }),
    ).toBe(false);
    expect(
      isVoiceChatEnabled({
        VOICE_CHAT_ENABLED: "true",
        NEXT_PUBLIC_VAPI_PUBLIC_KEY: "pk",
        VAPI_WEBSITE_ASSISTANT_ID: "asst-web",
      }),
    ).toBe(true);
    expect(
      isVoiceChatEnabled({
        VOICE_CHAT_ENABLED: "true",
        VAPI_PRIVATE_API_KEY: "sk",
        VAPI_ORG_ID: "11111111-1111-4111-8111-111111111111",
      }),
    ).toBe(true);
    expect(
      isVoiceChatEnabled({
        VOICE_CHAT_ENABLED: "true",
        VAPI_PRIVATE_KEY: "sk",
        VAPI_ORG_ID: "11111111-1111-4111-8111-111111111111",
      }),
    ).toBe(true);
  });

  it("defaults caps to 5 minutes and 40 global sessions", () => {
    expect(voiceMaxSeconds({})).toBe(300);
    expect(voiceDailySessionCap({})).toBe(40);
    expect(voiceVisitorDailyCap({})).toBe(2);
    expect(voiceMaxSeconds({ VOICE_MAX_SECONDS: "120" })).toBe(120);
  });
});

describe("voice chat copy", () => {
  it("keeps leftover-free wording and no phone numbers", () => {
    const blob = Object.values(VOICE_COPY).join("\n");
    expect(leftoverFree(blob)).toBeNull();
    expect(blob).not.toMatch(/\bfree\b/i);
    expect(blob).not.toMatch(/tel:/);
    expect(blob).not.toMatch(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/);
    expect(fallbackForVoiceError("permission_denied")).toBe(VOICE_COPY.fallbackPermission);
    expect(fallbackForVoiceError("cap")).toBe(VOICE_COPY.fallbackCap);
  });
});
