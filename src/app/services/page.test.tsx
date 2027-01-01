import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ServicesPage, { metadata } from "@/app/services/page";
import { homeCopy, homeHowItWorks } from "@/lib/home";
import {
  SERVICES_META_DESCRIPTION,
  SERVICES_META_TITLE,
  SERVICES_PATH,
  servicesAutomateHeading,
  servicesCopy,
  servicesGetFoundHeading,
  servicesPrivateHeading,
  servicesQuestionsHeading,
  servicesSparkCopy,
  servicesStartHere,
} from "@/lib/services";
import { leftoverFree } from "@/lib/leftover-free";
import { BOOKING_CTA_HREF, nav, servicesNavItems as navItems, site } from "@/lib/site";
import { servicesFaqs } from "@/lib/site-faqs";

function servicesText() {
  const { container } = render(<ServicesPage />);
  return {
    container,
    text: container.textContent ?? "",
    html: container.innerHTML,
  };
}

function jsonLdBlocks(container: HTMLElement) {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].map(
    (node) => JSON.parse(node.textContent ?? "{}") as Record<string, unknown>,
  );
}

describe("Services page", () => {
  it("is in the primary nav after Opportunity Map and uses Services metadata", () => {
    expect(nav.find((item) => item.href === SERVICES_PATH)?.label).toBe(
      "Services",
    );
    expect(nav.findIndex((item) => item.href === "/opportunity")).toBeLessThan(
      nav.findIndex((item) => item.href === SERVICES_PATH),
    );
    expect(nav.find((item) => item.href === "/opportunity")?.label).toBe(
      "AI Opportunity Map",
    );
    expect(metadata.title).toEqual({ absolute: SERVICES_META_TITLE });
    expect(metadata.description).toBe(SERVICES_META_DESCRIPTION);
    expect(SERVICES_META_TITLE).toBe(
      "AI Automation Services for Small Business | StorenTech AI",
    );
    expect(SERVICES_META_DESCRIPTION).toBe(
      "Voice agents, website chat, follow-up, booking, admin, marketing and ads for small businesses. AI Opportunity Maps start at $1,000.",
    );
    expect(metadata.alternates).toEqual({ canonical: SERVICES_PATH });
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });

  it("renders the nine service sections in dropdown order, private AI last", () => {
    const { container, text, html } = servicesText();

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(text).toContain(servicesCopy.headline);
    expect(text).toContain(servicesCopy.lede);
    expect(text).toContain(servicesStartHere.heading);
    expect(text).toContain(servicesAutomateHeading);
    expect(text).toContain(servicesGetFoundHeading);
    expect(text).toContain(servicesPrivateHeading);
    expect(text).toContain(servicesQuestionsHeading);

    let cursor = 0;
    for (const item of navItems) {
      const index = text.indexOf(item.description, cursor);
      expect(index, item.description).toBeGreaterThanOrEqual(0);
      cursor = index + item.description.length;
    }

    const ids = [...container.querySelectorAll("[id]")].map(
      (section) => section.id,
    );
    expect(ids).toEqual(
      expect.arrayContaining([
        "opportunity-map",
        "automations",
        "voice-agents",
        "website-chat",
        "follow-up",
        "booking",
        "admin",
        "get-found",
        "marketing",
        "advertising",
        "private-local-ai",
        "questions",
      ]),
    );
    expect(ids.indexOf("opportunity-map")).toBeLessThan(ids.indexOf("voice-agents"));
    expect(ids.indexOf("advertising")).toBeLessThan(ids.indexOf("private-local-ai"));
    for (const step of homeHowItWorks.steps) {
      expect(text).toContain(step.title);
      expect(text).toContain(step.body);
    }
    expect(leftoverFree(text)).toBeNull();

    expect(text).toContain(
      "Website pages, blog posts, video, LinkedIn and email, planned around your offer and written in your voice, so the right people find you and know what to do next.",
    );
    expect(text).toContain(
      "Ad creative and media placement, including TV and streaming, for the right account, once your first automations are paying off and you know who is worth reaching.",
    );
    expect(html).not.toContain("build.nvidia.com");
    expect(screen.queryByRole("link", { name: /DGX Spark/i })).toBeNull();
    expect(text).not.toMatch(/\bDGX\b/);
    expect(text).not.toMatch(/GB10|Grace Blackwell/);
    expect(text).not.toMatch(/\bROIA\b/);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text).not.toMatch(/\bSpark\b/);
    expect(text).not.toMatch(/\bNVIDIA\b/i);
    expect(screen.queryByRole("heading", { name: /^FAQ$/i })).toBeNull();
    for (const item of servicesFaqs) {
      expect(text).toContain(item.question);
      expect(text).toContain(item.answer);
    }
  });

  it("keeps generic private-and-local copy in the last section without hardware brands", () => {
    const { container, html, text } = servicesText();
    const spark = container.querySelector("#private-local-ai");
    expect(spark).not.toBeNull();
    expect(spark?.textContent).toContain(homeCopy.headline);
    expect(spark?.textContent).toContain(homeCopy.proof);
    expect(spark?.textContent).toContain(homeCopy.dataTitle);
    expect(spark?.textContent).toContain(homeCopy.dataBody);
    expect(spark?.textContent).toContain(servicesSparkCopy.proof);
    expect(spark?.textContent).not.toMatch(/\bSpark\b/);
    expect(spark?.textContent).not.toMatch(/\bDGX\b/);
    expect(spark?.textContent).not.toMatch(/GB10|Grace Blackwell/);
    expect(spark?.textContent).not.toMatch(/\bNVIDIA\b/i);
    expect(spark?.querySelector("a[href*='nvidia']")).toBeNull();
    expect(html).not.toContain("https://build.nvidia.com/spark");
    expect(text).not.toMatch(/\bDGX\b/);
    expect(container.querySelector("#opportunity-map")?.textContent).not.toMatch(
      /\bSpark\b/,
    );
  });

  it("emits ItemList, BreadcrumbList, and FAQPage JSON-LD with no price fields", () => {
    const { container } = render(<ServicesPage />);
    const blocks = jsonLdBlocks(container);
    const types = blocks.map((block) => block["@type"]);
    expect(types).toEqual(["ItemList", "BreadcrumbList", "FAQPage"]);

    const list = blocks[0] as {
      itemListElement: { item: { name: string; description: string } }[];
    };
    expect(list.itemListElement).toHaveLength(9);
    expect(list.itemListElement[8].item.name).toBe(
      "Private and local AI (add-on, last)",
    );
    for (const [index, item] of navItems.entries()) {
      expect(list.itemListElement[index].item.name).toBe(item.label);
      expect(list.itemListElement[index].item.description).toBe(item.description);
    }

    const faq = blocks[2] as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(faq.mainEntity).toHaveLength(servicesFaqs.length);
    for (const [index, item] of servicesFaqs.entries()) {
      expect(faq.mainEntity[index].name).toBe(item.question);
      expect(faq.mainEntity[index].acceptedAnswer.text).toBe(item.answer);
    }

    const blob = JSON.stringify(blocks);
    expect(blob).not.toContain('"price"');
    expect(blob).not.toContain("priceRange");
    expect(blob).not.toContain("tel:");
    expect(blob).not.toContain("mailto:");
    expect(blob).not.toMatch(/\bDGX\b/);
    expect(JSON.stringify(metadata)).not.toMatch(/\bDGX\b/);
  });

  it("keeps Book a call CTAs on the page", () => {
    render(<ServicesPage />);
    expect(
      screen.queryByRole("link", { name: site.offer.interviewCta }),
    ).toBeNull();
    const bookings = screen.getAllByRole("link", {
      name: site.offer.bookingCta,
    });
    expect(bookings.length).toBeGreaterThanOrEqual(1);
    for (const cta of bookings) {
      expect(cta).toHaveAttribute("href", BOOKING_CTA_HREF);
      expect(cta.textContent).toBe("Book a call");
    }
  });
});
