import { describe, expect, it } from "vitest";
import { mergeTranscript, pairFinalTurns } from "@/lib/voice/transcript";

describe("voice transcript merge", () => {
  it("replaces a partial bubble then freezes the final", () => {
    const first = mergeTranscript([], {
      role: "user",
      text: "missed",
      isFinal: false,
    });
    const second = mergeTranscript(first, {
      role: "user",
      text: "missed calls after hours",
      isFinal: false,
    });
    expect(second).toHaveLength(1);
    expect(second[0]?.text).toBe("missed calls after hours");
    expect(second[0]?.isFinal).toBe(false);

    const final = mergeTranscript(second, {
      role: "user",
      text: "missed calls after hours",
      isFinal: true,
    });
    expect(final).toHaveLength(1);
    expect(final[0]?.isFinal).toBe(true);

    const assistant = mergeTranscript(final, {
      role: "assistant",
      text: "That is a common leak.",
      isFinal: true,
    });
    expect(assistant).toHaveLength(2);
    expect(pairFinalTurns(assistant)).toEqual({
      pairs: [
        {
          question: "missed calls after hours",
          answer: "That is a common leak.",
        },
      ],
      pendingUser: "",
    });
  });

  it("starts a new bubble when the role changes", () => {
    const user = mergeTranscript([], {
      role: "user",
      text: "hello",
      isFinal: true,
    });
    const assistantPartial = mergeTranscript(user, {
      role: "assistant",
      text: "Hi",
      isFinal: false,
    });
    expect(assistantPartial.map((row) => row.role)).toEqual(["user", "assistant"]);
  });

  it("ignores empty transcripts", () => {
    expect(mergeTranscript([], { role: "user", text: "  ", isFinal: true })).toEqual([]);
  });
});
