import { describe, expect, it } from "vitest";
import {
  signVoiceTurnToken,
  verifyVoiceTurnToken,
  voiceTurnSecret,
  voiceTurnTokenTtlSeconds,
} from "@/lib/voice-chat/turn-token";

const sessionId = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const otherId = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const env = { VOICE_TURN_SECRET: "turn-secret", VOICE_MAX_SECONDS: "300" };

describe("voice turn tokens", () => {
  it("prefers VOICE_TURN_SECRET, then CRON_SECRET", () => {
    expect(voiceTurnSecret({ VOICE_TURN_SECRET: "a", CRON_SECRET: "b" })).toBe("a");
    expect(voiceTurnSecret({ CRON_SECRET: "b" })).toBe("b");
    expect(voiceTurnSecret({})).toBe("");
  });

  it("signs a short-lived HMAC over sessionId and expiry", () => {
    const now = 1_700_000_000_000;
    const token = signVoiceTurnToken(sessionId, env, now);
    expect(token).toMatch(new RegExp(`^${sessionId}\\.\\d+\\.[A-Za-z0-9_-]+$`));
    expect(verifyVoiceTurnToken(token, sessionId, env, now + 1000)).toBe(true);
    expect(voiceTurnTokenTtlSeconds(env)).toBe(420);
  });

  it("rejects missing, expired, mismatched, and forged tokens", () => {
    const now = 1_700_000_000_000;
    const token = signVoiceTurnToken(sessionId, env, now);
    expect(verifyVoiceTurnToken("", sessionId, env, now)).toBe(false);
    expect(verifyVoiceTurnToken(token, otherId, env, now)).toBe(false);
    expect(verifyVoiceTurnToken(token, sessionId, env, now + 421_000)).toBe(false);
    expect(verifyVoiceTurnToken(`${sessionId}.9999999999.not-a-mac`, sessionId, env, now)).toBe(
      false,
    );
    expect(verifyVoiceTurnToken(token, sessionId, { VOICE_TURN_SECRET: "other" }, now)).toBe(
      false,
    );
    expect(signVoiceTurnToken("not-a-uuid", env, now)).toBeNull();
    expect(signVoiceTurnToken(sessionId, {}, now)).toBeNull();
  });
});
