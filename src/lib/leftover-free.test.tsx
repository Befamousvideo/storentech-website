import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import AboutPage from "@/app/about/page";
import ContactPage from "@/app/contact/page";
import FreeAiMapPage from "@/app/free-ai-map/page";
import HowItWorksPage from "@/app/how-it-works/page";
import OpportunityPage from "@/app/opportunity/page";
import HomePage from "@/app/page";
import ServicesPage from "@/app/services/page";
import WorkPage from "@/app/work/page";
import { AutomationRoiAnalysisArticle } from "@/components/blog/AutomationRoiAnalysisArticle";
import { ContractorsLanding } from "@/components/ContractorsLanding";
import { Footer } from "@/components/Footer";
import { LawLanding } from "@/components/law/LawLanding";
import { getPost } from "@/lib/blog";
import {
  FREE_AI_MAP_HEADLINE,
  FREE_AI_MAP_PATH,
  FREE_AI_MAP_PROMPT,
  FREE_AI_MAP_THANK_YOU_CTA,
} from "@/lib/free-ai-map";
import { leftoverFree } from "@/lib/leftover-free";
import { servicesNavItems, site } from "@/lib/site";
import { siteFaqs } from "@/lib/site-faqs";

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>(
    "next/navigation",
  );
  return {
    ...actual,
    usePathname: vi.fn(() => FREE_AI_MAP_PATH),
    useSearchParams: vi.fn(() => new URLSearchParams()),
  };
});

function pageText(node: ReactElement) {
  const { container } = render(node);
  return container.textContent ?? "";
}

describe("leftover-free", () => {
  it("fails on free, at no cost, consult, 1-hour, ranges, and complimentary", () => {
    expect(leftoverFree("Book a free 15-minute call")).toBe("free");
    expect(leftoverFree("Start with a free 15-minute conversation")).toBe(
      "free",
    );
    expect(leftoverFree("Book a 15-minute intro call at no cost.")).toBe(
      "at no cost",
    );
    expect(leftoverFree("There's no cost")).toBe("no cost");
    expect(leftoverFree("free consultation")).toBe("consult");
    expect(leftoverFree("consult")).toBe("consult");
    expect(leftoverFree("Book a paid 1-hour consult")).toBe("1-hour");
    expect(leftoverFree("full service AI consultancy")).toBeNull();
    expect(leftoverFree("AI consultants")).toBeNull();
    expect(
      leftoverFree("/blog/comparing-ai-consultants-what-you-are-buying"),
    ).toBeNull();
    expect(leftoverFree("complimentary")).toBe("complimentary");
    expect(leftoverFree("$2,000")).toBe("$2,000");
    expect(leftoverFree("$3,000")).toBe("$3,000");
    expect(leftoverFree("$2,000–$3,000")).toBe("$2,000");
    expect(leftoverFree("Book a call")).toBeNull();
    expect(
      leftoverFree("StorenTech won't start free", { allowNotFree: true }),
    ).toBeNull();
  });

  it("fails leftover banned terms on site pages", () => {
    const pages: { name: string; text: string }[] = [
      { name: "/", text: pageText(<HomePage />) },
      { name: "/services", text: pageText(<ServicesPage />) },
      { name: "/how-it-works", text: pageText(<HowItWorksPage />) },
      { name: "/opportunity", text: pageText(<OpportunityPage />) },
      { name: "/work", text: pageText(<WorkPage />) },
      { name: "/about", text: pageText(<AboutPage />) },
      { name: "/contact", text: pageText(<ContactPage />) },
      { name: "/law", text: pageText(<LawLanding />) },
      { name: "/contractors", text: pageText(<ContractorsLanding />) },
      { name: "/free-ai-map", text: pageText(<FreeAiMapPage />) },
      { name: "footer", text: pageText(<Footer />) },
    ];

    for (const page of pages) {
      expect(leftoverFree(page.text), page.name).toBeNull();
    }

    const mapPost = getPost("what-is-an-automation-roi-analysis");
    expect(mapPost).toBeDefined();
    const blogText = pageText(
      <AutomationRoiAnalysisArticle post={mapPost!} />,
    );
    expect(leftoverFree(blogText, { allowNotFree: true })).toBeNull();
    expect(blogText.toLowerCase()).not.toMatch(/\bfree\b/);
    expect(blogText).toContain("AI Opportunity Maps start at $1,000.");
    expect(blogText.toLowerCase()).not.toContain("complimentary");
    expect(blogText).not.toContain("$2,000");
    expect(blogText).not.toContain("$3,000");
    expect(blogText).toMatch(/paid/i);
    expect(blogText).toContain("bookings, appointments, estimates, intakes");
    expect(pageText(<LawLanding />)).toContain(
      "Appointment requests and reminders",
    );
    expect(pageText(<LawLanding />)).not.toContain(
      "Consultation requests and reminders",
    );
  });

  it("drops (start here) from the Services dropdown Map label", () => {
    expect(servicesNavItems[0].label).toBe("AI Opportunity Map");
    expect(servicesNavItems[0].label).not.toMatch(/start here/i);
  });

  it("keeps /free-ai-map from pairing Free with the Map", () => {
    expect(FREE_AI_MAP_PATH).toBe("/free-ai-map");
    expect(FREE_AI_MAP_HEADLINE).toBe(
      "AI Opportunity Map Prompt for Business Owners",
    );
    expect(leftoverFree(FREE_AI_MAP_HEADLINE)).toBeNull();
    expect(leftoverFree(FREE_AI_MAP_PROMPT)).toBeNull();
    expect(leftoverFree(FREE_AI_MAP_THANK_YOU_CTA)).toBeNull();
  });

  it("does not mention a 1-hour consult and uses Book a call", () => {
    expect(site.offer.bookingCta).toBe("Book a call");
    expect(leftoverFree(pageText(<ServicesPage />))).toBeNull();
    expect(
      siteFaqs.some((item) =>
        /\bconsult(?:ation)?\b|1-hour|\bfree\b/i.test(item.answer),
      ),
    ).toBe(false);
    expect(leftoverFree(pageText(<HowItWorksPage />))).toBeNull();
    expect(
      siteFaqs.find((item) => item.question === "How do I get started?")?.answer,
    ).toBe(
      "Book a call so we can learn about your business. Next is an AI Opportunity Map, and AI Opportunity Maps start at $1,000. Then we build the automations that pay back first, scoped from the Map.",
    );
  });
});
