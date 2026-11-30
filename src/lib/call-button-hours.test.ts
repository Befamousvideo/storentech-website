import { describe, expect, it } from "vitest";
import {
  CALL_BUTTON_TIME_ZONE,
  isCallButtonVisible,
} from "@/lib/call-button-hours";

describe("restaurants tap-to-call hours", () => {
  it("uses America/Los_Angeles and is open Monday–Thursday 9 AM–5 PM", () => {
    expect(CALL_BUTTON_TIME_ZONE).toBe("America/Los_Angeles");
    // Tuesday 1 Dec 2026, 9:00 AM PT = 17:00 UTC (PST).
    expect(isCallButtonVisible(new Date("2026-12-01T17:00:00.000Z"))).toBe(
      true,
    );
    // 10:00 AM PT
    expect(isCallButtonVisible(new Date("2026-12-01T18:00:00.000Z"))).toBe(
      true,
    );
    // 4:59 PM PT
    expect(isCallButtonVisible(new Date("2026-12-02T00:59:00.000Z"))).toBe(
      true,
    );
  });

  it("hides at 5 PM, before 9 AM, and on Friday–Sunday", () => {
    // Tuesday 5:00 PM PT
    expect(isCallButtonVisible(new Date("2026-12-02T01:00:00.000Z"))).toBe(
      false,
    );
    // Tuesday 8:59 AM PT
    expect(isCallButtonVisible(new Date("2026-12-01T16:59:00.000Z"))).toBe(
      false,
    );
    // Friday 4 Dec 2026, 10:00 AM PT
    expect(isCallButtonVisible(new Date("2026-12-04T18:00:00.000Z"))).toBe(
      false,
    );
    // Saturday 5 Dec 2026, 10:00 AM PT
    expect(isCallButtonVisible(new Date("2026-12-05T18:00:00.000Z"))).toBe(
      false,
    );
    // Sunday 6 Dec 2026, 10:00 AM PT
    expect(isCallButtonVisible(new Date("2026-12-06T18:00:00.000Z"))).toBe(
      false,
    );
  });

  it("hides on December 23–25 even when that date is a weekday", () => {
    // Wed 23 Dec 2026, 10:00 AM PT
    expect(isCallButtonVisible(new Date("2026-12-23T18:00:00.000Z"))).toBe(
      false,
    );
    // Thu 24 Dec 2026, 10:00 AM PT
    expect(isCallButtonVisible(new Date("2026-12-24T18:00:00.000Z"))).toBe(
      false,
    );
    // Fri 25 Dec 2026, 10:00 AM PT
    expect(isCallButtonVisible(new Date("2026-12-25T18:00:00.000Z"))).toBe(
      false,
    );
  });

  it("stays correct during PDT", () => {
    // Tuesday 2 Jun 2026, 10:00 AM PT = 17:00 UTC (PDT).
    expect(isCallButtonVisible(new Date("2026-06-02T17:00:00.000Z"))).toBe(
      true,
    );
    // 8:59 AM PT
    expect(isCallButtonVisible(new Date("2026-06-02T15:59:00.000Z"))).toBe(
      false,
    );
  });
});
