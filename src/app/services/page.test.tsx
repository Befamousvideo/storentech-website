import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ServicesPage, { metadata } from "@/app/services/page";
import { homeCopy } from "@/lib/home";
import {
  SERVICES_META_DESCRIPTION,
  SERVICES_META_TITLE,
  SERVICES_PATH,
  servicesAdvertising,
  servicesAutomation,
  servicesCopy,
  servicesMapCopy,
  servicesMarketing,
  servicesSparkCopy,
} from "@/lib/services";
import { INTERVIEW_CTA_ATTR, mapValue, nav, site } from "@/lib/site";

function servicesText() {
  const { container } = render(<ServicesPage />);
  return {
    container,
    text: container.textContent ?? "",
    html: container.innerHTML,
  };
}

describe("Services page", () => {
  it("is in the primary nav and uses Services metadata", () => {
    expect(nav).toContainEqual({ href: SERVICES_PATH, label: "Services" });
    expect(nav.findIndex((item) => item.href === "/opportunity")).toBeLessThan(
      nav.findIndex((item) => item.href === SERVICES_PATH),
    );
    expect(metadata.title).toBe(SERVICES_META_TITLE);
    expect(metadata.description).toBe(SERVICES_META_DESCRIPTION);
    expect(metadata.alternates).toEqual({ canonical: SERVICES_PATH });
  });

  it("renders Map, Spark, Advertising, Marketing, and Automation in that order", () => {
    const { container, text, html } = servicesText();

    const order = [
      servicesCopy.headline,
      servicesMapCopy.headline,
      mapValue.lede,
      servicesSparkCopy.headline,
      servicesSparkCopy.lede,
      servicesSparkCopy.proof,
      servicesSparkCopy.dataTitle,
      servicesSparkCopy.dataBody,
      servicesAdvertising.kicker,
      servicesAdvertising.title,
      servicesAdvertising.body,
      servicesMarketing.kicker,
      servicesMarketing.title,
      servicesMarketing.body,
      servicesAutomation.kicker,
      servicesAutomation.headline,
      servicesAutomation.lede,
    ];
    let cursor = 0;
    for (const chunk of order) {
      const index = text.indexOf(chunk, cursor);
      expect(index, chunk).toBeGreaterThanOrEqual(0);
      cursor = index + chunk.length;
    }

    const ids = [...container.querySelectorAll("section[id]")].map(
      (section) => section.id,
    );
    expect(ids).toEqual([
      "opportunity-map",
      "spark",
      "advertising",
      "marketing",
      "automation",
    ]);

    expect(html).not.toContain("build.nvidia.com");
    expect(screen.queryByRole("link", { name: /DGX Spark/i })).toBeNull();
    expect(text).not.toContain(homeCopy.costTitle);
    expect(text).not.toMatch(/\bROIA\b/);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text).not.toMatch(
      /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+DGX Sparks?\b/i,
    );
  });

  it("moves the local-AI hero and data-stays-yours copy into Spark without an NVIDIA link", () => {
    const { container, html } = servicesText();
    const spark = container.querySelector("#spark");
    expect(spark).not.toBeNull();
    expect(spark?.textContent).toContain(homeCopy.headline);
    expect(spark?.textContent).toContain(homeCopy.subhead);
    expect(spark?.textContent).toContain(homeCopy.proof);
    expect(spark?.textContent).toContain(homeCopy.dataTitle);
    expect(spark?.textContent).toContain(homeCopy.dataBody);
    expect(spark?.querySelector("a")).toBeNull();
    expect(html).not.toContain("https://build.nvidia.com/spark");
  });

  it("reuses work items for advertising, marketing, and automation", () => {
    const { text } = servicesText();
    expect(text).toContain("CTV / OTT creative + media");
    expect(text).toContain("AI content + distribution");
    for (const job of servicesAutomation.jobs) {
      expect(text).toContain(job.title);
      expect(text).toContain(job.body);
    }
  });

  it("keeps Interview and Book CTAs on the page", () => {
    render(<ServicesPage />);
    const interviews = screen.getAllByRole("link", {
      name: site.offer.interviewCta,
    });
    expect(interviews.length).toBeGreaterThanOrEqual(1);
    for (const cta of interviews) {
      expect(cta).toHaveAttribute("href", site.interviewCtaHref);
      expect(cta).toHaveAttribute("data-cta", INTERVIEW_CTA_ATTR);
    }
    expect(
      screen.getAllByRole("link", { name: site.offer.bookingCta }).length,
    ).toBeGreaterThanOrEqual(1);
  });
});
