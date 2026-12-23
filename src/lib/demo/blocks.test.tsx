import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DemoOffer } from "@/components/demo/DemoOffer";
import { DemoPrimaryCta } from "@/components/demo/DemoPrimaryCta";
import { DemoServices } from "@/components/demo/DemoServices";
import {
  demoCtaKind,
  demoServiceItems,
  demoShowOffer,
  demoSlot4,
} from "@/lib/demo/blocks";
import {
  DEMO_CALLBACK_LABEL,
  DEMO_FORM_LABEL,
  DEMO_INTERVIEW_LABEL,
  DEMO_OFFER_PLACEHOLDER,
  DEMO_SERVICE_CHATBOT,
  DEMO_SERVICE_OPPORTUNITY_MAP,
  DEMO_SERVICE_VOICE_AGENT,
  DEMO_SLOT4_MISSED_CALL_LABEL,
  DEMO_SLOT4_PLACEHOLDER_LABEL,
} from "@/lib/demo/copy";
import { leftoverFree } from "@/lib/leftover-free";
import {
  DEMO_BOOK_CALL_HREF,
  DEMO_BOOK_CALL_LABEL,
  DEMO_INTERVIEW_HREF,
  getDemoProspect,
  type DemoProspect,
} from "@/lib/demo/prospects";

const base = getDemoProspect("connected-heating")!;

function withProspect(patch: Partial<DemoProspect>): DemoProspect {
  return { ...base, ...patch };
}

describe("demo page blocks", () => {
  it("defaults to book CTA, hidden slot 4, and offer off", () => {
    expect(demoCtaKind(base)).toBe("book");
    expect(demoSlot4(base)).toBe("hidden");
    expect(demoShowOffer(base)).toBe(false);
    expect(demoCtaKind({ ...base, cta: undefined })).toBe("book");
    expect(demoSlot4({ ...base, slot4: undefined })).toBe("hidden");
    expect(demoShowOffer({ ...base, showOffer: undefined })).toBe(false);
  });

  it("always lists AI Opportunity Map, voice agent, and chatbot", () => {
    const titles = demoServiceItems(base).map((item) => item.title);
    expect(titles).toEqual([
      DEMO_SERVICE_OPPORTUNITY_MAP,
      DEMO_SERVICE_VOICE_AGENT,
      DEMO_SERVICE_CHATBOT,
    ]);
    expect(titles.join(" ")).not.toMatch(/\bOpp\b/);
    expect(DEMO_SERVICE_OPPORTUNITY_MAP).toBe("AI Opportunity Map");
  });

  it("adds slot 4 with a one-line config change", () => {
    const placeholder = demoServiceItems(
      withProspect({ slot4: "placeholder" }),
    ).map((item) => item.title);
    expect(placeholder).toHaveLength(4);
    expect(placeholder[3]).toBe(DEMO_SLOT4_PLACEHOLDER_LABEL);

    const missed = demoServiceItems(
      withProspect({ slot4: "missed-call-textback" }),
    ).map((item) => item.title);
    expect(missed[3]).toBe(DEMO_SLOT4_MISSED_CALL_LABEL);
  });

  it("renders only the configured primary CTA", () => {
    const { unmount: unmountBook } = render(
      <DemoPrimaryCta prospect={base} />,
    );
    expect(
      screen.getByRole("link", { name: DEMO_BOOK_CALL_LABEL }),
    ).toHaveAttribute("href", DEMO_BOOK_CALL_HREF);
    expect(screen.queryByRole("link", { name: DEMO_INTERVIEW_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_CALLBACK_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_FORM_LABEL })).toBeNull();
    unmountBook();

    const { unmount: unmountInterview } = render(
      <DemoPrimaryCta prospect={withProspect({ cta: "interview" })} />,
    );
    expect(
      screen.getByRole("link", { name: DEMO_INTERVIEW_LABEL }),
    ).toHaveAttribute("href", DEMO_INTERVIEW_HREF);
    expect(screen.queryByRole("link", { name: DEMO_BOOK_CALL_LABEL })).toBeNull();
    unmountInterview();

    render(<DemoPrimaryCta prospect={withProspect({ cta: "callback" })} />);
    expect(
      screen.getByRole("button", { name: DEMO_CALLBACK_LABEL }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: DEMO_BOOK_CALL_LABEL })).toBeNull();
  });

  it("keeps the offer block off until the flag is true", () => {
    const { unmount } = render(<DemoOffer prospect={base} />);
    expect(screen.queryByText(DEMO_OFFER_PLACEHOLDER)).toBeNull();
    unmount();
    render(<DemoOffer prospect={withProspect({ showOffer: true })} />);
    expect(screen.getByText(DEMO_OFFER_PLACEHOLDER)).toBeInTheDocument();
  });

  it("keeps service copy leftover-free and spelled out", () => {
    const { container } = render(
      <DemoServices prospect={withProspect({ slot4: "missed-call-textback" })} />,
    );
    const text = container.textContent ?? "";
    expect(leftoverFree(text)).toBeNull();
    expect(text).not.toMatch(/\bfree\b/i);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text).not.toContain(";");
    expect(text).toContain(DEMO_SERVICE_OPPORTUNITY_MAP);
  });
});
