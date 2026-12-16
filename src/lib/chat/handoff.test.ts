import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import { hasDisallowedPersonName } from "@/lib/chat/closing";
import {
  FRUSTRATION_REPLY,
  HUMAN_HANDOFF_REPLY,
  isFrustrationRequest,
  isHumanHandoffRequest,
} from "@/lib/chat/handoff";
import { CHAT_BOOK_CTA } from "@/lib/chat/public-flag";

describe("human handoff", () => {
  it("matches Talk to a person and frustration, not product questions about a person", () => {
    expect(isHumanHandoffRequest("Talk to a person")).toBe(true);
    expect(isFrustrationRequest("Talk to a person")).toBe(false);
    expect(isHumanHandoffRequest("this isn't helping")).toBe(true);
    expect(isFrustrationRequest("this isn't helping")).toBe(true);
    expect(FRUSTRATION_REPLY).toMatch(/^Sorry about that\./);
    expect(
      isHumanHandoffRequest(
        "if a customer is mad do u keep the bot talking or get a person involved?",
      ),
    ).toBe(false);
  });

  it("offers Book a call and a callback without banned copy", () => {
    expect(HUMAN_HANDOFF_REPLY).not.toMatch(/^Sorry about that\./);
    expect(HUMAN_HANDOFF_REPLY).toContain(CHAT_BOOK_CTA);
    expect(HUMAN_HANDOFF_REPLY).toMatch(/callback/i);
    expect(hasDisallowedPersonName(HUMAN_HANDOFF_REPLY)).toBe(false);
    expect(leftoverFree(HUMAN_HANDOFF_REPLY)).toBeNull();
    expect(HUMAN_HANDOFF_REPLY).not.toMatch(/\bfree\b/i);
  });
});
