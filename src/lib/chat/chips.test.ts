import { describe, expect, it } from "vitest";
import {
  AFTER_HANDOFF_CHIPS,
  DEFAULT_CHIPS,
  DISCOVERY_CHIPS,
  suggestedChips,
} from "@/lib/chat/chips";
import { CALLBACK_INVITE } from "@/lib/chat/callback";
import { DISCOVERY_REPLY } from "@/lib/chat/discovery";
import { HUMAN_HANDOFF_REPLY } from "@/lib/chat/handoff";
import { CHAT_PERSONA } from "@/lib/chat/persona";

describe("suggestedChips", () => {
  it("starts with Mary's six greeting chips", () => {
    expect(DEFAULT_CHIPS).toEqual([
      "What do you automate?",
      "Pricing",
      "I run a ___ business",
      "How do I get started?",
      "Book a call",
      "Have someone call me back",
    ]);
    expect(
      suggestedChips([{ role: "helper", text: CHAT_PERSONA.greeting }]),
    ).toEqual([...DEFAULT_CHIPS]);
  });

  it("switches to discovery chips after the discovery reply", () => {
    expect(
      suggestedChips([
        { role: "helper", text: CHAT_PERSONA.greeting },
        { role: "user", text: "I own a mfg company in LA" },
        { role: "helper", text: DISCOVERY_REPLY },
      ]),
    ).toEqual([...DISCOVERY_CHIPS]);
  });

  it("drops the callback chip after a handoff or callback invite", () => {
    expect(
      suggestedChips([{ role: "helper", text: HUMAN_HANDOFF_REPLY, showCallbackForm: true }]),
    ).toEqual([...AFTER_HANDOFF_CHIPS]);
    expect(
      suggestedChips([{ role: "helper", text: CALLBACK_INVITE, showCallbackForm: true }]),
    ).toEqual([...AFTER_HANDOFF_CHIPS]);
  });

  it("does not repeat the last visitor chip", () => {
    expect(
      suggestedChips([
        { role: "helper", text: CHAT_PERSONA.greeting },
        { role: "user", text: "What do you do?" },
        { role: "helper", text: "StorenTech finds leaks." },
      ]),
    ).not.toContain("What do you do?");
  });
});
