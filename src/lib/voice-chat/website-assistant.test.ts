import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import { SARAH_ELEVENLABS_VOICE_ID } from "@/lib/voice-chat/samples";
import { toSpokenGreeting, VAPI_SPOKEN_AI_REPLACEMENTS } from "@/lib/voice-chat/speak-ai";
import {
  buildWebsiteVoiceAssistant,
  WEBSITE_VOICE_FIRST_MESSAGE,
  WEBSITE_VOICE_RECORDING_OFF,
} from "@/lib/voice-chat/website-assistant";

describe("website transient assistant", () => {
  it("turns recording off, omits tools, and uses Sarah's ElevenLabs voice", () => {
    const assistant = buildWebsiteVoiceAssistant({
      ELEVENLABS_PRONUNCIATION_DICTIONARY_ID: "dict-1",
      ELEVENLABS_PRONUNCIATION_DICTIONARY_VERSION_ID: "ver-1",
    });
    expect(assistant.artifactPlan).toEqual(WEBSITE_VOICE_RECORDING_OFF);
    expect(assistant.tools).toEqual([]);
    expect(assistant.model.tools).toEqual([]);
    expect(assistant.voice).toMatchObject({
      provider: "11labs",
      voiceId: SARAH_ELEVENLABS_VOICE_ID,
      model: "eleven_v4_turbo",
    });
    expect(assistant.voice.pronunciationDictionaryLocators).toEqual([
      { pronunciationDictionaryId: "dict-1", versionId: "ver-1" },
    ]);
    expect(assistant.firstMessage).toBe(toSpokenGreeting(WEBSITE_VOICE_FIRST_MESSAGE));
    expect(assistant.firstMessage).toMatch(/ay, eye assistant/);
    expect(assistant.firstMessage).not.toMatch(/\bAI\b/);
    expect(assistant.model.provider).toBe("custom-llm");
    expect(String(assistant.model.url)).toMatch(/\/api\/voice\/llm$/);
    expect(String(assistant.model.url)).not.toMatch(/turnToken=/);
    expect(String(assistant.model.url)).not.toMatch(/sessionId=/);
    expect(assistant.model.model).toBe("gpt-4o");
    expect(assistant.model.temperature).toBe(0);
    expect(assistant.maxDurationSeconds).toBe(300);
    expect(assistant.voice.chunkPlan).toEqual({
      enabled: true,
      formatPlan: {
        enabled: true,
        replacements: VAPI_SPOKEN_AI_REPLACEMENTS,
      },
    });
    expect(leftoverFree(assistant.firstMessage)).toBeNull();
  });

  it("puts the turn token in Authorization, never in the custom-llm URL", () => {
    const sessionId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
    const turnToken = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee.1.secret-mac";
    const assistant = buildWebsiteVoiceAssistant({}, 300, { sessionId, turnToken });
    expect(String(assistant.model.url)).toMatch(/\/api\/voice\/llm$/);
    expect(String(assistant.model.url)).not.toMatch(/turnToken=/);
    expect(String(assistant.model.url)).not.toMatch(/sessionId=/);
    expect(String(assistant.model.url)).not.toContain(turnToken);
    expect(assistant.model.headers).toEqual({
      Authorization: `Bearer ${turnToken}`,
      "x-voice-session-id": sessionId,
    });
  });
});
