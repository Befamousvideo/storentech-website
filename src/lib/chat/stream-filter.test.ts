import { describe, expect, it } from "vitest";
import { DEFAULT_CLOSING } from "@/lib/chat/closing";
import { CHAT_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";
import {
  sanitizeStreamSentence,
  streamTextFailsGuardrails,
  takeCompleteSentences,
} from "@/lib/chat/stream-filter";

describe("stream-filter", () => {
  it("holds an incomplete sentence until punctuation", () => {
    expect(takeCompleteSentences("Missed calls and slow")).toEqual({
      ready: "",
      rest: "Missed calls and slow",
    });
    expect(takeCompleteSentences("Missed calls leak. Then we")).toEqual({
      ready: "Missed calls leak.",
      rest: " Then we",
    });
  });

  it("fails banned visitor copy before it can be shown", () => {
    expect(streamTextFailsGuardrails("The map is free.", CHAT_KNOWLEDGE_BASE)).toBe(
      true,
    );
    expect(streamTextFailsGuardrails("Book a consult tomorrow.", CHAT_KNOWLEDGE_BASE)).toBe(
      true,
    );
    expect(
      streamTextFailsGuardrails(
        "StorenTech helps commercial real estate firms with follow-up. Book a call.",
        CHAT_KNOWLEDGE_BASE,
      ),
    ).toBe(false);
  });

  it("strips visitor CTA leftovers from a sentence that still passes", () => {
    expect(sanitizeStreamSentence("  Use Book a call.  ")).toBe(DEFAULT_CLOSING);
  });
});
