import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import {
  HVAC_DEMO_ASSISTANT_V1,
  HVAC_DEMO_ASSISTANT_VERSION,
} from "@/lib/demo/assistants/hvac.v1";

describe("HVAC demo assistant config", () => {
  it("is a versioned receptionist prompt with a 3.5 minute cap", () => {
    expect(HVAC_DEMO_ASSISTANT_VERSION).toBe("hvac.v1");
    expect(HVAC_DEMO_ASSISTANT_V1.maxDurationSeconds).toBe(210);
    expect(HVAC_DEMO_ASSISTANT_V1.model.model).toBe("gpt-4o-mini");
    expect(HVAC_DEMO_ASSISTANT_V1.voice.provider).toBe("11labs");
    expect(HVAC_DEMO_ASSISTANT_V1.transcriber.provider).toBe("deepgram");
    const prompt = HVAC_DEMO_ASSISTANT_V1.model.messages[0]?.content ?? "";
    expect(HVAC_DEMO_ASSISTANT_V1.firstMessage).toContain("Sarah");
    expect(prompt).toContain("You are Sarah");
    expect(prompt).toContain("{{companyName}}");
    expect(prompt).toContain("AI receptionist");
    expect(prompt).toMatch(/never claim to be human/i);
    expect(JSON.stringify(HVAC_DEMO_ASSISTANT_V1)).not.toContain(
      "9e0a6184-ccc7-49d2-9ef0-31acfac1cf59",
    );
    expect(prompt).toMatch(/book a service call/i);
    expect(prompt).toMatch(/hours/i);
    expect(prompt).toMatch(/emergency/i);
    expect(JSON.stringify(HVAC_DEMO_ASSISTANT_V1)).not.toMatch(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/);
    expect(JSON.stringify(HVAC_DEMO_ASSISTANT_V1)).not.toContain("tel:");
    expect(prompt).not.toMatch(/\bOpp\b/);
    expect(prompt).not.toContain(";");
    expect(leftoverFree(prompt)).toBeNull();
  });
});
