import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage, { metadata } from "@/app/page";
import {
  HOME_JSON_LD_DESCRIPTION,
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
  homeBridge,
  homeCopy,
  homeFinalCta,
  homeHero,
  homeHowItWorks,
  homeMapValue,
  homeServicesBand,
  homeTrust,
  homeWhatWeAutomate,
  homeWhoWeHelp,
} from "@/lib/home";
import { professionalServiceLd } from "@/lib/seo";
import { leftoverFree } from "@/lib/leftover-free";
import { BOOKING_CTA_HREF, site } from "@/lib/site";
import { siteFaqs } from "@/lib/site-faqs";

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

const PRICE_PHRASE = "AI Opportunity Maps start at $1,000.";

describe("Home page copy", () => {
  it("renders Mary's deck in the accepted order with Talk to Sarah", () => {
    const { container } = render(<HomePage />);
    const text = container.textContent ?? "";

    const headline = screen.getByRole("heading", {
      level: 1,
      name: homeHero.headline,
    });
    expect(headline).toHaveClass("home-headline");
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByLabelText("Talk to Sarah")).toBeInTheDocument();
    expect(screen.getByText(homeHero.sarahKicker)).toBeInTheDocument();

    const order = [
      homeHero.kicker,
      homeHero.headline,
      homeHero.subhead,
      ...homeWhatWeAutomate.flatMap((section) => [
        section.title,
        ...("tagline" in section ? [section.tagline] : []),
        section.body,
        ...("link" in section ? [section.link.label] : []),
      ]),
      homeBridge.text,
      homeMapValue.heading,
      ...homeMapValue.bullets,
      homeMapValue.link.label,
      homeMapValue.trust,
      homeHowItWorks.heading,
      ...homeHowItWorks.steps.flatMap((step) => [step.title, step.body]),
      ...homeTrust.flatMap((section) => [section.title, section.body]),
      homeWhoWeHelp.heading,
      homeWhoWeHelp.line,
      homeServicesBand.heading,
      homeServicesBand.line,
      ...siteFaqs.flatMap((item) => [item.question, item.answer]),
      homeFinalCta.heading,
      homeFinalCta.body,
    ];
    let cursor = 0;
    for (const chunk of order) {
      const index = text.indexOf(chunk, cursor);
      expect(index, chunk).toBeGreaterThanOrEqual(0);
      cursor = index + chunk.length;
    }

    expect(screen.getByRole("link", { name: "Law firms" })).toHaveAttribute(
      "href",
      "/law",
    );
    expect(
      screen.getByRole("link", { name: "Contractors and home services" }),
    ).toHaveAttribute("href", "/contractors");
    expect(screen.queryByRole("link", { name: "Restaurants" })).toBeNull();
    expect(
      screen.getAllByRole("link", { name: "See all services" }).length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByRole("link", {
        name: "See what a voice agent can do for a small business",
      }),
    ).toHaveAttribute("href", "/blog/ai-voice-agent-small-business");
    expect(
      screen.getByRole("link", {
        name: "See what is inside an AI Opportunity Map",
      }),
    ).toHaveAttribute("href", "/opportunity");
  });

  it("uses Book a call CTAs and does not send visitors to NVIDIA", () => {
    const { html } = homepageText();
    render(<HomePage />);

    expect(html).not.toContain("build.nvidia.com");
    expect(screen.queryByRole("link", { name: /DGX Spark/i })).toBeNull();
    expect(
      screen.queryByRole("link", {
        name: site.offer.interviewCta,
      }),
    ).toBeNull();

    const bookings = screen.getAllByRole("link", { name: site.offer.bookingCta });
    expect(bookings.length).toBeGreaterThanOrEqual(1);
    for (const cta of bookings) {
      expect(cta).toHaveAttribute("href", BOOKING_CTA_HREF);
      expect(cta).toHaveClass("btn");
      expect(cta.textContent).toBe("Book a call");
    }
  });
});

describe("Home page positioning guards", () => {
  it("keeps Spark, NVIDIA, DGX, 8x, productivity, and the higher price off the homepage", () => {
    const { text, html } = homepageText();

    expect(text).not.toContain(homeCopy.headline);
    expect(text).not.toContain(homeCopy.subhead);
    expect(text).not.toContain(homeCopy.proof);
    expect(text).not.toContain(homeCopy.dataTitle);
    expect(text).not.toContain("Humans in the loop");
    expect(text).not.toContain("Selective about clients");
    expect(text).not.toContain("Costs stay down");
    expect(text).not.toContain("Security stays high");
    expect(text).not.toMatch(/\bROIA\b/);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text.toLowerCase()).not.toContain("complimentary");
    expect(text.toLowerCase()).not.toMatch(/on-?premises/);
    expect(text).not.toMatch(/\bSpark\b/);
    expect(text).not.toMatch(/\bNVIDIA\b/i);
    expect(text).not.toMatch(/\bDGX\b/);
    expect(text.toLowerCase()).not.toContain("data center");
    expect(text).not.toMatch(/\b8x\b/i);
    expect(text).not.toMatch(/\bProductivity\b/);
    expect(text).not.toContain("$2,000");
    expect(text).not.toContain("$3,000");
    expect(text.toLowerCase()).not.toContain("consult");
    expect(html).not.toContain("build.nvidia.com");
    expect(html).not.toContain("tel:");
    expect(html).not.toContain("mailto:");
    expect(leftoverFree(text)).toBeNull();
    expect(leftoverFree(html)).toBeNull();
    expect(screen.queryByRole("heading", { name: /^FAQ$/i })).toBeNull();
    expect(screen.getByRole("heading", { name: "Common questions" })).toBeInTheDocument();
  });

  it("sets homepage title and description from the accepted SEO strings", () => {
    expect(metadata.title).toEqual({ absolute: HOME_META_TITLE });
    expect(metadata.description).toBe(HOME_META_DESCRIPTION);
    expect(metadata.openGraph?.title).toBe(HOME_META_TITLE);
    expect(metadata.openGraph?.description).toBe(HOME_META_DESCRIPTION);
    expect(metadata.alternates).toEqual({ canonical: "/" });
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(HOME_META_TITLE).toBe(
      "AI Automation for Orange County Businesses | StorenTech AI",
    );
    expect(HOME_META_DESCRIPTION).toBe(
      "StorenTech AI finds where Orange County businesses lose calls, leads and hours, and which automations pay back first. AI Opportunity Maps start at $1,000.",
    );
    expect(HOME_META_DESCRIPTION).toContain(PRICE_PHRASE);
    expect(JSON.stringify(metadata).toLowerCase()).not.toMatch(/\bfree\b/);
    expect(JSON.stringify(metadata)).not.toMatch(/\bROIA\b/);
    expect(JSON.stringify(metadata).toLowerCase()).not.toMatch(/on-?premises/);
  });

  it("uses the exact published price phrase and keeps people in control", () => {
    const { text } = homepageText();
    expect(text).toContain(PRICE_PHRASE);
    expect(text.replaceAll(PRICE_PHRASE, "")).not.toMatch(
      /Maps start at \$1,000/,
    );
    expect(text).toContain("Will my team still make the important decisions?");
    expect(
      siteFaqs.find(
        (item) => item.question === "Will my team still make the important decisions?",
      )?.answer,
    ).toMatch(/^Yes\. AI takes/);
    expect(text).toContain(
      "Important decisions still pass through a person.",
    );
    expect(text).toContain(
      "The goal is fewer voicemails and fewer callers moving on to the next company.",
    );
    expect(text).toContain(
      "So interested people are less likely to go cold while you're busy.",
    );
    expect(
      siteFaqs.find((item) => item.question === "What does it cost?")?.answer,
    ).toBe(
      "AI Opportunity Maps start at $1,000. We confirm the final price with you once we understand your business.",
    );
    expect(text).not.toContain("Vincent");
    expect(homeHowItWorks.steps.map((step) => step.title)).toEqual([
      "AI Opportunity Map",
      "Build Plan",
      "Build and run what pays",
    ]);
  });
});

describe("Home page SEO", () => {
  it("emits ProfessionalService and FAQPage JSON-LD without tel, email, or price fields", () => {
    const blocks = homepageLd();
    const types = blocks.map((block) => block["@type"]);
    expect(types).toEqual(["ProfessionalService", "FAQPage"]);
    expect(blocks[0]).toEqual(professionalServiceLd());
    expect(blocks[0].description).toBe(HOME_JSON_LD_DESCRIPTION);
    expect(blocks[0].areaServed).toBe("Orange County, California");
    expect(blocks[0].foundingDate).toBe("2023");
    expect(blocks[0].sameAs).toEqual([
      "https://www.linkedin.com/company/storentechai",
    ]);
    expect(blocks[0]).not.toHaveProperty("telephone");
    expect(blocks[0]).not.toHaveProperty("email");
    expect(blocks[0]).not.toHaveProperty("price");
    expect(blocks[0]).not.toHaveProperty("priceRange");
    expect(blocks[0]).not.toHaveProperty("offers");

    const faq = blocks[1];
    expect(faq.mainEntity).toHaveLength(siteFaqs.length);
    for (const [index, item] of siteFaqs.entries()) {
      expect(faq.mainEntity[index].name).toBe(item.question);
      expect(faq.mainEntity[index].acceptedAnswer.text).toBe(item.answer);
    }

    const blob = JSON.stringify(blocks);
    expect(blob).not.toContain("tel:");
    expect(blob).not.toContain("mailto:");
    expect(blob).not.toContain('"price"');
    expect(blob).not.toContain("priceRange");
    expect(blob.toLowerCase()).not.toMatch(/on-?premises/);
  });
});
