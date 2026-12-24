import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DemoOffer } from "@/components/demo/DemoOffer";
import { DemoPrimaryCta } from "@/components/demo/DemoPrimaryCta";
import { DemoServices } from "@/components/demo/DemoServices";
import {
  demoCtaKind,
  demoServiceItems,
  demoShowMessageVincent,
  demoShowOffer,
  demoSlot4,
} from "@/lib/demo/blocks";
import {
  DEMO_CALLBACK_LABEL,
  DEMO_FORM_LABEL,
  DEMO_INTERVIEW_LABEL,
  DEMO_MESSAGE_VINCENT,
  DEMO_SERVICE_CHATBOT,
  DEMO_SERVICE_OPPORTUNITY_MAP,
  DEMO_SERVICE_VOICE_AGENT,
  DEMO_SLOT4_MISSED_CALL_LABEL,
  DEMO_SLOT4_PLACEHOLDER_LABEL,
} from "@/lib/demo/copy";
import { leftoverFree } from "@/lib/leftover-free";
import { UNPUBLISHED_OFFER_DRAFT, UNPUBLISHED_STRINGS } from "@/lib/demo/unpublished";
import {
  DEMO_BOOK_CALL_HREF,
  DEMO_BOOK_CALL_LABEL,
  getDemoProspect,
  type DemoProspect,
} from "@/lib/demo/prospects";

const base = getDemoProspect("connected-heating")!;

function withProspect(patch: Partial<DemoProspect>): DemoProspect {
  return { ...base, ...patch };
}

describe("demo page blocks", () => {
  it("defaults to book CTA, missed-call slot 4, offer off, and Message Vincent off", () => {
    expect(demoCtaKind(base)).toBe("book");
    expect(demoSlot4(base)).toBe("missed-call-textback");
    expect(demoShowOffer(base)).toBe(false);
    expect(demoShowMessageVincent(base)).toBe(false);
    expect(demoCtaKind({ ...base, cta: undefined })).toBe("book");
    expect(demoSlot4({ ...base, slot4: undefined })).toBe("missed-call-textback");
    expect(demoShowOffer({ ...base, showOffer: undefined })).toBe(false);
    expect(
      demoShowMessageVincent({ ...base, showMessageVincent: undefined }),
    ).toBe(false);
  });

  it("always lists AI Opportunity Map, voice agent, chatbot, and card 4", () => {
    const titles = demoServiceItems(base).map((item) => item.title);
    expect(titles).toEqual([
      DEMO_SERVICE_OPPORTUNITY_MAP,
      DEMO_SERVICE_VOICE_AGENT,
      DEMO_SERVICE_CHATBOT,
      DEMO_SLOT4_MISSED_CALL_LABEL,
    ]);
    expect(titles.join(" ")).not.toMatch(/\bOpp\b/);
    expect(DEMO_SERVICE_OPPORTUNITY_MAP).toBe("AI Opportunity Map");
  });

  it("swaps slot 4 with a one-line config change", () => {
    const placeholder = demoServiceItems(
      withProspect({ slot4: "placeholder" }),
    ).map((item) => item.title);
    expect(placeholder).toHaveLength(4);
    expect(placeholder[3]).toBe(DEMO_SLOT4_PLACEHOLDER_LABEL);

    const hidden = demoServiceItems(withProspect({ slot4: "hidden" }));
    expect(hidden).toHaveLength(3);
  });

  it("renders Book a call even if another CTA kind is set", () => {
    const { unmount: unmountBook } = render(
      <DemoPrimaryCta prospect={base} />,
    );
    expect(
      screen.getByRole("link", { name: DEMO_BOOK_CALL_LABEL }),
    ).toHaveAttribute("href", DEMO_BOOK_CALL_HREF);
    expect(screen.queryByText(DEMO_MESSAGE_VINCENT)).toBeNull();
    expect(screen.queryByRole("link", { name: DEMO_INTERVIEW_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_CALLBACK_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_FORM_LABEL })).toBeNull();
    unmountBook();

    const { unmount: unmountInterview } = render(
      <DemoPrimaryCta prospect={withProspect({ cta: "interview" })} />,
    );
    expect(
      screen.getByRole("link", { name: DEMO_BOOK_CALL_LABEL }),
    ).toHaveAttribute("href", DEMO_BOOK_CALL_HREF);
    expect(screen.queryByRole("link", { name: DEMO_INTERVIEW_LABEL })).toBeNull();
    expect(screen.queryByRole("link", { name: DEMO_INTERVIEW_LABEL })).toBeNull();
    unmountInterview();

    const customHref = "https://calendar.app.google/custom-demo-slot";
    render(
      <DemoPrimaryCta
        prospect={withProspect({ bookCallHref: customHref, cta: "callback" })}
      />,
    );
    expect(
      screen.getByRole("link", { name: DEMO_BOOK_CALL_LABEL }),
    ).toHaveAttribute("href", customHref);
    expect(screen.queryByRole("button", { name: DEMO_CALLBACK_LABEL })).toBeNull();
  });

  it("hides Message Vincent until the prospect flag is true", () => {
    const { unmount } = render(<DemoPrimaryCta prospect={base} />);
    expect(screen.queryByText(DEMO_MESSAGE_VINCENT)).toBeNull();
    unmount();
    render(
      <DemoPrimaryCta prospect={withProspect({ showMessageVincent: true })} />,
    );
    expect(screen.getByText(DEMO_MESSAGE_VINCENT)).toBeInTheDocument();
  });

  it("does not render the offer block even when the flag is true", () => {
    const { unmount } = render(<DemoOffer prospect={base} />);
    expect(screen.queryByText(UNPUBLISHED_OFFER_DRAFT)).toBeNull();
    unmount();
    const { container } = render(
      <DemoOffer prospect={withProspect({ showOffer: true })} />,
    );
    expect(container.textContent).toBe("");
    expect(screen.queryByText(UNPUBLISHED_OFFER_DRAFT)).toBeNull();
  });

  it("keeps service copy leftover-free and spelled out", () => {
    const { container } = render(<DemoServices prospect={base} />);
    const text = container.textContent ?? "";
    expect(leftoverFree(text)).toBeNull();
    expect(text).not.toMatch(/\bfree\b/i);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text).not.toContain(";");
    expect(text).toContain(DEMO_SERVICE_OPPORTUNITY_MAP);
    expect(text).toContain("AI Opportunity Maps start at $1,000.");
    expect(text).not.toContain("Automation ROI Analysis");
  });

  it("keeps unpublished draft strings out of demo page modules", () => {
    const files = [
      "src/components/demo/PostcardDemo.tsx",
      "src/components/demo/DemoOffer.tsx",
      "src/components/demo/DemoHero.tsx",
      "src/lib/demo/copy.ts",
      "src/lib/demo/blocks.ts",
      "src/lib/demo/prospects.ts",
    ];
    for (const file of files) {
      const text = readFileSync(join(process.cwd(), file), "utf8");
      expect(text, file).not.toContain("unpublished");
      for (const snippet of UNPUBLISHED_STRINGS) {
        expect(text, `${file} ${snippet}`).not.toContain(snippet);
      }
    }
    expect(UNPUBLISHED_OFFER_DRAFT).toContain("$2,000");
  });
});
