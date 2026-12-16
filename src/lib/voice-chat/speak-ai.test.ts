import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fromSpokenAi, toSpokenAi } from "@/lib/voice-chat/speak-ai";
import { filterDisplayedVoiceTranscript } from "@/lib/voice-chat/filter";
import { VOICE_CHANNEL_RULES, VOICE_CHAT_INSTRUCTIONS } from "@/lib/voice-chat/prompt";
import { leftoverFree } from "@/lib/leftover-free";
import { VOICE_SAMPLE_REPLIES } from "@/lib/voice-chat/samples";

describe("spoken AI letters", () => {
  it("sends AI to the voice as A.I. and keeps AI on the transcript", () => {
    const source = "An AI Opportunity Map is how we rank AI work.";
    const spoken = toSpokenAi(source);
    expect(spoken).toContain("A.I. Opportunity Map");
    expect(spoken).toMatch(/rank A\.I\. work/);
    expect(spoken).not.toMatch(/\bAI\b/);
    expect(fromSpokenAi(spoken)).toBe(source);
    expect(filterDisplayedVoiceTranscript("A.I. Opportunity Map ranks A.I. work.")).toBe(
      "AI Opportunity Map ranks AI work.",
    );
  });

  it("does not rewrite EMAIL or AIR", () => {
    expect(toSpokenAi("Email the AIR report.")).toBe("Email the AIR report.");
  });

  it("keeps the website voice prompt leftover-free and includes spoken-letter guidance", () => {
    expect(leftoverFree(VOICE_CHANNEL_RULES)).toBeNull();
    expect(VOICE_CHAT_INSTRUCTIONS).toContain(VOICE_CHANNEL_RULES);
    expect(VOICE_CHAT_INSTRUCTIONS).toMatch(/A\.I\./);
    expect(VOICE_CHAT_INSTRUCTIONS).toMatch(/Do not read URLs/);
    expect(VOICE_CHAT_INSTRUCTIONS).toMatch(/Never read phone numbers/);
  });

  it("transforms the three voice:sample replies the same way", () => {
    expect(VOICE_SAMPLE_REPLIES).toHaveLength(3);
    const mapSample = VOICE_SAMPLE_REPLIES.find((row) => row.slug === "opportunity-map");
    expect(toSpokenAi(mapSample?.text ?? "")).toContain("A.I. Opportunity Map");
    expect(toSpokenAi(VOICE_SAMPLE_REPLIES[0]?.text ?? "")).toContain("A.I. assistant");
  });

  it("runs voice:sample through eleven_v4_turbo without an argv path check", () => {
    const source = readFileSync(join(process.cwd(), "scripts/voice-sample.ts"), "utf8");
    expect(source).toMatch(/model_id:\s*"eleven_v4_turbo"/);
    expect(source).toMatch(/main\(\)\.catch/);
    expect(source).not.toMatch(/process\.argv\[1\]/);
  });
});
