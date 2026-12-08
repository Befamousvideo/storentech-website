import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage, { metadata } from "@/app/page";
import {
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
  homeCopy,
  homeHero,
} from "@/lib/home";
import { organizationLd } from "@/lib/seo";
import { INTERVIEW_CTA_ATTR, mapValue, site } from "@/lib/site";

function homepageLd() {
  const { container } = render(<HomePage />);
  const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')];
  return scripts.map((script) => JSON.parse(script.textContent ?? "{}"));
}

function homepageText() {
  const { container } = render(<HomePage />);
  return {
    container,
    text: container.textContent ?? "",
    html: container.innerHTML,
  };
}

describe("Home page copy", () => {
  it("renders the AI Opportunity Map hero, map value, remaining pillars, and CTAs in order", () => {
    const { container } = render(<HomePage />);
    const text = container.textContent ?? "";

    const headline = screen.getByRole("heading", {
      level: 1,
      name: homeHero.headline,
    });
    expect(headline).toHaveClass("service-title");
    expect(headline.nextElementSibling).toHaveTextContent(homeHero.siLede);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector(".map-value")).not.toBeNull();

    const order = [
      homeHero.headline,
      homeHero.siLede,
      site.offer.primary,
      homeHero.who,
      homeHero.how,
      homeHero.next,
      mapValue.lede,
      homeCopy.costTitle,
      homeCopy.costBody,
      homeCopy.securityTitle,
      homeCopy.securityBody,
      homeCopy.productivityTitle,
      homeCopy.productivityBody,
      homeCopy.productivityFootnote,
      site.offer.interviewCta,
      site.offer.bookingCta,
    ];
    let cursor = 0;
    for (const chunk of order) {
      const index = text.indexOf(chunk, cursor);
      expect(index, chunk).toBeGreaterThanOrEqual(0);
      cursor = index + chunk.length;
    }
  });

  it("keeps the productivity block visually smaller than the remaining pillars", () => {
    const { container } = render(<HomePage />);
    const productivity = container.querySelector("#productivity");
    const cost = container.querySelector("#costs");

    expect(productivity).toHaveClass("home-productivity");
    expect(cost).toHaveClass("home-pillar");
    expect(productivity?.querySelector("h2")).toHaveTextContent(
      homeCopy.productivityTitle,
    );
    expect(productivity?.querySelector(".home-footnote")).toHaveTextContent(
      homeCopy.productivityFootnote,
    );
  });

  it("does not send visitors to NVIDIA and uses Interview and Book CTAs", () => {
    const { html } = homepageText();
    render(<HomePage />);

    expect(html).not.toContain("build.nvidia.com");
    expect(html).not.toContain("https://build.nvidia.com/spark");
    expect(screen.queryByRole("link", { name: /DGX Spark/i })).toBeNull();
    expect(screen.queryByText(homeCopy.dataTitle)).toBeNull();
    expect(screen.queryByText(homeCopy.proof)).toBeNull();

    const interviews = screen.getAllByRole("link", {
      name: site.offer.interviewCta,
    });
    expect(interviews.length).toBeGreaterThanOrEqual(1);
    for (const cta of interviews) {
      expect(cta).toHaveAttribute("href", site.interviewCtaHref);
      expect(cta).toHaveAttribute("data-cta", INTERVIEW_CTA_ATTR);
      expect(cta).toHaveClass("btn", "btn-solid");
    }

    const bookings = screen.getAllByRole("link", { name: site.offer.bookingCta });
    expect(bookings.length).toBeGreaterThanOrEqual(1);
    for (const cta of bookings) {
      expect(cta).toHaveAttribute("href", site.intakeUrl);
    }
  });
});

describe("Home page positioning guards", () => {
  it("does not keep the local-AI hero, NVIDIA strip, FAQ, or banned terms on the homepage", () => {
    const { text, html } = homepageText();

    expect(text).not.toContain(homeCopy.headline);
    expect(text).not.toContain(homeCopy.subhead);
    expect(text).not.toContain(homeCopy.proof);
    expect(text).not.toContain(homeCopy.dataTitle);
    expect(text).not.toContain("Humans in the loop");
    expect(text).not.toContain("Selective about clients");
    expect(text).not.toContain("Common questions");
    expect(text).not.toContain("Talk to Sarah");
    expect(text).not.toMatch(/\bROIA\b/);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text.toLowerCase()).not.toMatch(/\bfree\b/);
    expect(text.toLowerCase()).not.toContain("complimentary");
    expect(text.toLowerCase()).not.toMatch(/on-?premises/);
    expect(text).not.toMatch(
      /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+DGX Sparks?\b/i,
    );
    expect(html).not.toContain("build.nvidia.com");
    expect(html).not.toContain("tel:");
    expect(html).not.toContain("mailto:");
  });

  it("sets homepage title and description from the Opportunity Map hero, with no price", () => {
    expect(metadata.title).toEqual({ absolute: HOME_META_TITLE });
    expect(metadata.description).toBe(HOME_META_DESCRIPTION);
    expect(metadata.openGraph?.title).toBe(HOME_META_TITLE);
    expect(metadata.openGraph?.description).toBe(HOME_META_DESCRIPTION);
    expect(HOME_META_TITLE).toBe(`StorenTech AI — ${homeHero.headline}`);
    expect(HOME_META_DESCRIPTION).toBe(`${homeHero.siLede} ${site.offer.primary}`);
    expect(JSON.stringify(metadata)).not.toMatch(/\$[\d,]+/);
    expect(JSON.stringify(metadata).toLowerCase()).not.toMatch(/\bfree\b/);
    expect(JSON.stringify(metadata)).not.toMatch(/\bROIA\b/);
    expect(JSON.stringify(metadata).toLowerCase()).not.toMatch(/on-?premises/);
    expect(JSON.stringify(metadata)).not.toMatch(
      /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+DGX Sparks?\b/i,
    );
  });
});

describe("Home page SEO", () => {
  it("emits a single Organization JSON-LD block without FAQPage or priced copy", () => {
    const blocks = homepageLd();
    const types = blocks.map((block) => block["@type"]);
    expect(types).toEqual(["Organization"]);
    expect(blocks[0]).toEqual(
      organizationLd({ description: HOME_META_DESCRIPTION }),
    );
    expect(JSON.stringify(blocks)).not.toContain("tel:");
    expect(JSON.stringify(blocks)).not.toContain("mailto:");
    expect(JSON.stringify(blocks)).not.toMatch(/\$[\d,]+/);
    expect(JSON.stringify(blocks)).not.toContain("FAQPage");
    expect(JSON.stringify(blocks).toLowerCase()).not.toMatch(/on-?premises/);
    expect(JSON.stringify(blocks)).not.toMatch(
      /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+DGX Sparks?\b/i,
    );
  });
});
