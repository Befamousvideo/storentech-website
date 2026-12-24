import { describe, expect, it } from "vitest";
import {
  DEMO_TTL_DAYS,
  demoProspects,
  getDemoProspect,
  type DemoProspect,
} from "@/lib/demo/prospects";
import {
  demoStatus,
  isDemoExpired,
  prospectExpiresAt,
  resolveDemoProspect,
} from "@/lib/demo/resolve";

function fixture(patch: Partial<DemoProspect> & Pick<DemoProspect, "slug" | "company" | "createdAt" | "active">): DemoProspect {
  return {
    city: "Tustin",
    trade: "HVAC",
    demoPromptExample: "Need a technician tomorrow morning?",
    vertical: "hvac",
    ...patch,
  };
}

const inactive = fixture({
  slug: "taken-down",
  company: "Taken Down Heating",
  createdAt: "2026-12-01",
  active: false,
});

const expired = fixture({
  slug: "expired-heating",
  company: "Expired Heating",
  createdAt: "2026-01-01",
  expiresAt: "2026-04-01",
  active: true,
});

describe("demo slug resolution", () => {
  it("resolves connected-heating as a live HVAC prospect", () => {
    const prospect = getDemoProspect("connected-heating");
    expect(prospect).toMatchObject({
      slug: "connected-heating",
      company: "Connected Heating and Air Conditioning",
      city: "Tustin",
      trade: "HVAC",
      vertical: "hvac",
      active: true,
      showOffer: false,
      showMessageVincent: false,
      slot4: "missed-call-textback",
    });
    expect(resolveDemoProspect("connected-heating", new Date("2026-12-23"))).toEqual({
      kind: "live",
      prospect,
    });
    expect(demoProspects.some((row) => row.slug === "kei-concepts")).toBe(false);
  });

  it("404s unknown slugs", () => {
    expect(resolveDemoProspect("not-a-company")).toEqual({ kind: "unknown" });
    expect(getDemoProspect("not-a-company")).toBeUndefined();
  });

  it("defaults expiry to created date plus 90 days", () => {
    const prospect = getDemoProspect("connected-heating");
    expect(prospect).toBeDefined();
    if (!prospect) return;
    expect(prospect.expiresAt).toBeUndefined();
    expect(prospectExpiresAt(prospect).toISOString().startsWith("2027-03-23")).toBe(
      true,
    );
    expect(DEMO_TTL_DAYS).toBe(90);
    expect(isDemoExpired(prospect, new Date("2026-12-24T00:00:00Z"))).toBe(false);
    expect(isDemoExpired(prospect, new Date("2027-03-23T00:00:00Z"))).toBe(true);
  });

  it("treats inactive, expired, and DEMO_PAGES_DISABLED as ended", () => {
    expect(demoStatus(inactive, new Date("2026-12-23"))).toBe("ended");
    expect(demoStatus(expired, new Date("2026-04-01"))).toBe("ended");
    expect(demoStatus(expired, new Date("2026-03-31"))).toBe("live");
    expect(
      demoStatus(getDemoProspect("connected-heating")!, new Date("2026-12-23"), {
        DEMO_PAGES_DISABLED: "true",
      }),
    ).toBe("ended");
  });
});
