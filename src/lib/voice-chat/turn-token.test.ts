import { describe, expect, it, vi } from "vitest";
import {
  resetVoiceTurnSecretFallbackWarningForTests,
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
    resetVoiceTurnSecretFallbackWarningForTests();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      voiceTurnSecret({
        VOICE_TURN_SECRET: "dedicated-turn-secret",
        CRON_SECRET: "cron-fallback-secret-value",
      }),
    ).toBe("dedicated-turn-secret");
    expect(warn).not.toHaveBeenCalled();
    expect(voiceTurnSecret({ CRON_SECRET: "cron-fallback-secret-value" })).toBe(
      "cron-fallback-secret-value",
    );
    expect(voiceTurnSecret({})).toBe("");
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "VOICE_TURN_SECRET is unset; falling back to CRON_SECRET for voice turn HMAC.",
    );
    const logged = warn.mock.calls.flat().join(" ");
    expect(logged).not.toContain("dedicated-turn-secret");
    expect(logged).not.toContain("cron-fallback-secret-value");
    warn.mockRestore();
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
