import "server-only";
import { SARAH_ELEVENLABS_VOICE_ID } from "@/lib/voice-chat/samples";
import { voiceLlmUrl } from "@/lib/voice-chat/llm-url";
import { VOICE_CHAT_INSTRUCTIONS } from "@/lib/voice-chat/prompt";
import { toSpokenGreeting, VAPI_SPOKEN_AI_REPLACEMENTS } from "@/lib/voice-chat/speak-ai";

export const WEBSITE_VOICE_FIRST_MESSAGE =
  "Hi, I'm Sarah, StorenTech's AI assistant. What kind of business do you run, and what's taking up too much of your team's time?";

export const WEBSITE_VOICE_RECORDING_OFF = {
  recordingEnabled: false,
  videoRecordingEnabled: false,
} as const;

/**
 * Transient website assistant. Used so the web call can set the website prompt,
 * turn recording off, and omit the phone assistant's tools without changing
 * saved assistant 9e0a6184-ccc7-49d2-9ef0-31acfac1cf59.
 *
 * Vapi docs: a restricted public key / JWT with allowedAssistantIds accepts
 * only variableValues as assistantOverrides and cannot remove saved tools.
 * This config is started with an unrestricted public JWT from /api/voice/session.
 */
export function buildWebsiteVoiceAssistant(
  env: Record<string, string | undefined> = process.env,
  maxDurationSeconds = 300,
  auth?: { sessionId: string; turnToken: string },
) {
  // Optional locators are accepted by Vapi's 11labs voice object, but an
  // alias for “AI” on eleven_v4_turbo is ignored. Spoken AI on every reply
  // uses voice.chunkPlan.formatPlan.replacements (Vapi Voice formatting plan)
  // plus toSpokenAi on firstMessage.
  const dictionaryId = env.ELEVENLABS_PRONUNCIATION_DICTIONARY_ID?.trim() ?? "";
  const dictionaryVersion = env.ELEVENLABS_PRONUNCIATION_DICTIONARY_VERSION_ID?.trim() ?? "";
  const voice: Record<string, unknown> = {
    provider: "11labs",
    voiceId: SARAH_ELEVENLABS_VOICE_ID,
    model: "eleven_v4_turbo",
    chunkPlan: {
      enabled: true,
      formatPlan: {
        enabled: true,
        replacements: VAPI_SPOKEN_AI_REPLACEMENTS,
      },
    },
  };
  if (dictionaryId) {
    voice.pronunciationDictionaryLocators = [
      {
        pronunciationDictionaryId: dictionaryId,
        ...(dictionaryVersion ? { versionId: dictionaryVersion } : {}),
      },
    ];
  }
  const model: Record<string, unknown> = {
    provider: "custom-llm",
    url: voiceLlmUrl(env, auth?.sessionId, auth?.turnToken),
    model: env.VAPI_WEBSITE_MODEL?.trim() || "gpt-4o",
    tools: [] as unknown[],
    messages: [{ role: "system", content: VOICE_CHAT_INSTRUCTIONS }],
  };
  if (auth?.turnToken && auth.sessionId) {
    model.headers = {
      Authorization: `Bearer ${auth.turnToken}`,
      "x-voice-session-id": auth.sessionId,
    };
  }
  return {
    name: "Sarah website",
    firstMessage: toSpokenGreeting(WEBSITE_VOICE_FIRST_MESSAGE),
    maxDurationSeconds,
    tools: [] as unknown[],
    artifactPlan: { ...WEBSITE_VOICE_RECORDING_OFF },
    model,
    voice,
  };
}
