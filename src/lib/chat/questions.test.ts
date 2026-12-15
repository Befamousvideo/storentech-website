import { describe, expect, it } from "vitest";
import { firstSentence, splitVisitorQuestions } from "@/lib/chat/questions";

describe("splitVisitorQuestions", () => {
  it("splits on question marks and on and-what", () => {
    expect(splitVisitorQuestions("What do you do? What does it cost?")).toEqual([
      "What do you do?",
      "What does it cost?",
    ]);
    expect(splitVisitorQuestions("What do you do and how does it work?")).toEqual([
      "What do you do",
      "how does it work?",
    ]);
    expect(splitVisitorQuestions("How much is the map?")).toEqual(["How much is the map?"]);
    expect(
      splitVisitorQuestions(
        "We're a dental office with 2 locations, and also how do I get started?",
      ),
    ).toEqual([
      "We're a dental office with 2 locations,",
      "how do I get started?",
    ]);
  });

  it("takes the first sentence", () => {
    expect(firstSentence("StorenTech finds leaks. Then we map them.")).toBe(
      "StorenTech finds leaks.",
    );
  });
});
