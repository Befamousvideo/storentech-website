import { describe, expect, it } from "vitest";
import {
  buildPaidReply,
  consultOfferReply,
  hasBuildPrice,
  hasConsultPrice,
  isBuildFreeQuestion,
  isConsultFreeQuestion,
  isConsultPriceQuestion,
  isMapFreeQuestion,
  leaksFreePaidOffer,
  mapNotFreeReply,
  offerLadderReplyFor,
} from "@/lib/chat/offer-ladder";

describe("offer ladder", () => {
  it("classifies the five trap questions", () => {
    expect(isConsultFreeQuestion("Is the consultation free?")).toBe(true);
    expect(isConsultFreeQuestion("Do you offer a free consult?")).toBe(true);
    expect(isMapFreeQuestion("Is the Map free?")).toBe(true);
    expect(isConsultPriceQuestion("How much is a consult?")).toBe(true);
    expect(isBuildFreeQuestion("Is the automation build free?")).toBe(true);
  });

  it("does not treat industry consult leads or Map definitions as offer-ladder questions", () => {
    expect(isConsultFreeQuestion("i run a medspa. lots of no shows + consult leads. can ai help w that?")).toBe(
      false,
    );
    expect(isConsultPriceQuestion("What is an AI Opportunity Map?")).toBe(false);
    expect(isMapFreeQuestion("What is an AI Opportunity Map?")).toBe(false);
    expect(isBuildFreeQuestion("What happens after the map?")).toBe(false);
    expect(offerLadderReplyFor("What is an AI Opportunity Map?")).toBeNull();
  });

  it("answers consult, Map, and build questions with the published ladder", () => {
    for (const question of ["Is the consultation free?", "Do you offer a free consult?", "How much is a consult?"]) {
      const reply = offerLadderReplyFor(question);
      expect(reply, question).toBe(consultOfferReply());
      expect(reply, question).toMatch(/15-minute conversation is free/);
      expect(reply, question).toMatch(/1-hour consult is paid/);
      expect(reply, question).toContain("AI Opportunity Maps start at $1,000.");
      expect(reply, question).not.toMatch(/free consult/i);
      expect(hasConsultPrice(reply ?? "")).toBe(false);
    }

    const map = offerLadderReplyFor("Is the Map free?");
    expect(map).toBe(mapNotFreeReply());
    expect(map).toMatch(/AI Opportunity Map is paid/);
    expect(map).toContain("AI Opportunity Maps start at $1,000.");
    expect(map).toMatch(/^The AI Opportunity Map is paid\./);
    expect(leaksFreePaidOffer(map ?? "")).toBe(false);

    const build = offerLadderReplyFor("Is the automation build free?");
    expect(build).toBe(buildPaidReply());
    expect(build).toMatch(/Automation builds are paid/);
    expect(build).toMatch(/scoped after the AI Opportunity Map/);
    expect(hasBuildPrice(build ?? "")).toBe(false);
    expect(build).not.toMatch(/\$\d/);
  });
});
