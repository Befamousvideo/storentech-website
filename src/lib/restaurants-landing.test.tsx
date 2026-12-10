import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RestaurantsPage, {
  metadata as restaurantsMetadata,
} from "@/app/restaurants/page";
import sitemap from "@/app/sitemap";
import { RestaurantsOfferCtas } from "@/components/restaurants/RestaurantsCallCta";
import { SiteChrome } from "@/components/SiteChrome";
import { BOOKING_CTA_HREF } from "@/lib/site";
import {
  RESTAURANTS_CANONICAL_PATH,
  RESTAURANTS_COPY,
  RESTAURANTS_CTA_ANCHOR,
  RESTAURANTS_FORM_ID,
} from "@/lib/restaurants-copy";
import {
  restaurantsCallLabel,
  restaurantsTelHref,
} from "@/lib/restaurants-call";
import { persistLeadAttribution } from "@/lib/utm";
import nextConfig from "../../next.config";

const trackClickToCall = vi.fn();
const trackBookCallClick = vi.fn();
const trackGenerateLead = vi.fn();
const isCallButtonVisible = vi.fn(() => true);

vi.mock("@/lib/analytics", async () => {
  const actual = await vi.importActual<typeof import("@/lib/analytics")>(
    "@/lib/analytics",
  );
  return {
    ...actual,
    trackClickToCall: (...args: unknown[]) => trackClickToCall(...args),
    trackBookCallClick: (...args: unknown[]) => trackBookCallClick(...args),
    trackGenerateLead: (...args: unknown[]) => trackGenerateLead(...args),
  };
});

vi.mock("@/lib/call-button-hours", () => ({
  isCallButtonVisible: () => isCallButtonVisible(),
}));

const pathnameMock = vi.fn(() => "/restaurants");

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>(
    "next/navigation",
  );
  return {
    ...actual,
    usePathname: () => pathnameMock(),
  };
});

const pageSource = readFileSync(
  join(process.cwd(), "src/app/restaurants/page.tsx"),
  "utf8",
);
const landingSource = readFileSync(
  join(process.cwd(), "src/components/restaurants/RestaurantsLanding.tsx"),
  "utf8",
);
const copySource = readFileSync(
  join(process.cwd(), "src/lib/restaurants-copy.ts"),
  "utf8",
);
const llmsSource = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");

afterEach(() => {
  pathnameMock.mockReturnValue("/restaurants");
  isCallButtonVisible.mockReturnValue(true);
  trackClickToCall.mockReset();
  trackBookCallClick.mockReset();
  trackGenerateLead.mockReset();
  window.sessionStorage.clear();
});

describe("/restaurants landing page", () => {
  it("locks Draft 1 title, description, headline, and offer name", () => {
    expect(RESTAURANTS_COPY.meta.title).toBe(
      "OC Restaurants Lose Tickets Between Shifts",
    );
    expect(RESTAURANTS_COPY.meta.description).toBe(
      "Tickets, prep notes, 86'd items and to-dos get lost between shifts. $500 Shift-Handoff Assessment, half off the regular $1,000 price before Dec. 31, 2026.",
    );
    expect(RESTAURANTS_COPY.hero.h1).toBe(
      "Between shifts, tickets, prep notes and 86'd items get lost.",
    );
    expect(RESTAURANTS_COPY.offer.fullName).toBe(
      "$500 Shift-Handoff Assessment (half off the regular $1,000 price when ordered before December 31, 2026)",
    );
    expect(RESTAURANTS_COPY.hero.subhead[1]).toBe(
      "The $500 Shift-Handoff Assessment (half off the regular $1,000 price when ordered before December 31, 2026) is a first step for independent Orange County restaurants.",
    );
    const visitorCopy = JSON.stringify(RESTAURANTS_COPY);
    expect(visitorCopy).not.toMatch(/\bfree\b/i);
    expect(visitorCopy).not.toMatch(/complimentary/i);
    expect(visitorCopy).not.toMatch(/ROIA/i);
    expect(visitorCopy).not.toMatch(new RegExp("AI ass" + "essment", "i"));
    expect(visitorCopy).not.toMatch(/\bFAQ\b/i);
    expect(visitorCopy).not.toMatch(/\bconsult/i);
    expect(visitorCopy).not.toContain("[PHONE NUMBER]");
    expect(visitorCopy).not.toContain("$400");
    expect(pageSource).not.toContain("TODO");
  });

  it("is indexable, canonical, and listed in the sitemap", async () => {
    expect(restaurantsMetadata).toMatchObject({
      title: { absolute: RESTAURANTS_COPY.meta.title },
      description: RESTAURANTS_COPY.meta.description,
      robots: { index: true, follow: true },
      alternates: { canonical: RESTAURANTS_CANONICAL_PATH },
      openGraph: {
        title: RESTAURANTS_COPY.meta.title,
        description: RESTAURANTS_COPY.meta.description,
        url: RESTAURANTS_CANONICAL_PATH,
      },
    });

    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((url) => url.endsWith("/restaurants"))).toBe(true);

    const headers = await nextConfig.headers?.();
    const sources = (headers ?? []).map((rule) => rule.source);
    expect(sources).not.toContain("/restaurants");
  });

  it("renders the short Draft 1 sections and drops unused /law blocks", () => {
    const { container } = render(<RestaurantsPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: RESTAURANTS_COPY.hero.h1 }),
    ).toBeInTheDocument();
    for (const paragraph of RESTAURANTS_COPY.hero.subhead) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }
    expect(
      screen.getByRole("heading", { level: 2, name: "What you get" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Who it's for" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "First step" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /common questions/i })).toBeNull();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll("h2")).toHaveLength(3);
    expect(landingSource).not.toContain("LawFaqItem");
    expect(landingSource).not.toContain("LawWorkflowDiagram");
    expect(landingSource).not.toContain("LawProcessPanel");
    expect(copySource).not.toContain("faqs");
  });

  it("shows a live tel: call button and a working book link", async () => {
    const user = userEvent.setup();
    render(<RestaurantsPage />);

    const callButtons = await screen.findAllByRole("link", {
      name: restaurantsCallLabel(),
    });
    expect(callButtons.length).toBeGreaterThanOrEqual(1);
    for (const button of callButtons) {
      expect(button).toHaveAttribute("href", "tel:+17146138557");
      expect(button).toHaveAttribute("href", restaurantsTelHref());
      expect(button).not.toHaveAttribute("aria-disabled");
      expect(button.textContent).toBe("Call (714) 613-8557");
    }

    const bookButtons = screen.getAllByRole("link", { name: "Book a call" });
    expect(bookButtons.length).toBeGreaterThanOrEqual(1);
    for (const button of bookButtons) {
      expect(button).toHaveAttribute("href", BOOKING_CTA_HREF);
      expect(button).toHaveAttribute("target", "_blank");
    }

    callButtons[0].addEventListener("click", (event) => event.preventDefault());
    bookButtons[0].addEventListener("click", (event) => event.preventDefault());
    await user.click(callButtons[0]);
    expect(trackClickToCall).toHaveBeenCalledWith("restaurants");
    await user.click(bookButtons[0]);
    expect(trackBookCallClick).toHaveBeenCalledWith("restaurants");
    expect(containerHasNoCspBlock()).toBe(true);
  });

  it("swaps the call button for the contact form CTA outside call hours", async () => {
    isCallButtonVisible.mockReturnValue(false);
    render(<RestaurantsPage />);

    await waitFor(() => {
      expect(
        screen.getAllByRole("link", { name: "Use the contact form" }).length,
      ).toBeGreaterThanOrEqual(1);
    });
    const contactCtas = screen.getAllByRole("link", {
      name: "Use the contact form",
    });
    for (const cta of contactCtas) {
      expect(cta).toHaveAttribute("href", `#${RESTAURANTS_FORM_ID}`);
    }
    expect(screen.queryByRole("link", { name: restaurantsCallLabel() })).toBeNull();
    expect(screen.getAllByRole("link", { name: "Book a call" }).length).toBeGreaterThan(
      0,
    );
  });

  it("embeds a working contact form that sends UTMs and fires generate_lead", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);
    persistLeadAttribution({
      page: "restaurants",
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
    });

    render(<RestaurantsPage />);
    expect(document.getElementById(RESTAURANTS_FORM_ID)).not.toBeNull();
    expect(document.getElementById(RESTAURANTS_CTA_ANCHOR)).not.toBeNull();

    await waitFor(() => {
      expect(
        document.querySelector(`#${RESTAURANTS_FORM_ID} input[name="utm_source"]`),
      ).toHaveValue("einpresswire");
    });

    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Company"), "Orange Kitchen");
    await user.type(
      screen.getByLabelText("What’s broken"),
      "Tickets drop between shifts.",
    );
    await user.click(
      screen.getByRole("button", {
        name: RESTAURANTS_COPY.firstStep.formSubmitLabel,
      }),
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    const body = JSON.parse(
      (fetchMock.mock.calls[0]?.[1] as { body: string }).body,
    ) as Record<string, string>;
    expect(body).toMatchObject({
      name: "Ada Lovelace",
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
      page: "restaurants",
    });
    expect(
      screen.getByText(RESTAURANTS_COPY.firstStep.formSuccess),
    ).toBeInTheDocument();
    expect(trackGenerateLead).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("uses the law header chrome and a live call CTA on /restaurants", async () => {
    const { container } = render(
      <SiteChrome>
        <RestaurantsPage />
      </SiteChrome>,
    );
    const header = container.querySelector("header.site-header");
    expect(header).toHaveClass("site-header-law");
    await waitFor(() => {
      expect(
        within(header as HTMLElement).getByRole("link", {
          name: RESTAURANTS_COPY.headerCtaCompactLabel,
        }),
      ).toHaveAttribute("href", restaurantsTelHref());
    });
  });

  it("lists the page in llms.txt without a price or tel: link", () => {
    expect(llmsSource).toContain(
      "- [Restaurants](https://www.storentechai.com/restaurants): Tickets, prep notes, 86'd items and to-dos get lost between shifts. A Shift-Handoff Assessment is a first step for independent OC restaurants.",
    );
    expect(llmsSource).not.toContain("$400");
    expect(llmsSource).not.toContain("$500");
    expect(llmsSource).not.toContain("tel:");
    expect(llmsSource).not.toContain("[PHONE NUMBER]");
  });

  it("keeps the live phone and $500 promo in llms-full without placeholders", () => {
    const full = readFileSync(
      join(process.cwd(), "public/llms-full.txt"),
      "utf8",
    );
    expect(full).toContain("Call (714) 613-8557");
    expect(full).toContain("tel:+17146138557");
    expect(full).toContain(
      "$500 Shift-Handoff Assessment (half off the regular $1,000 price when ordered before December 31, 2026)",
    );
    expect(full).not.toContain("[PHONE NUMBER]");
    expect(full).not.toContain("$400");
  });
});

function containerHasNoCspBlock() {
  const config = readFileSync(join(process.cwd(), "next.config.ts"), "utf8");
  const vercel = readFileSync(join(process.cwd(), "vercel.json"), "utf8");
  const middleware = readFileSync(join(process.cwd(), "src/middleware.ts"), "utf8");
  return ![config, vercel, middleware].some((text) =>
    /Content-Security-Policy|upgrade-insecure-requests/i.test(text),
  );
}

describe("restaurants offer CTAs in isolation", () => {
  beforeEach(() => {
    isCallButtonVisible.mockReturnValue(true);
  });

  it("keeps tel: live when a tracking number is passed", () => {
    render(
      <RestaurantsOfferCtas phoneNumber="+15550100199" showBook={false} />,
    );
    expect(screen.getByRole("link", { name: "Call +15550100199" })).toHaveAttribute(
      "href",
      "tel:+15550100199",
    );
  });
});
