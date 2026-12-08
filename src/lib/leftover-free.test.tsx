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
import { servicesNavItems } from "@/lib/site";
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
  it("allows only the 15-minute call/conversation phrases", () => {
    expect(leftoverFree("Book a free 15-minute call")).toBeNull();
    expect(leftoverFree("Start with a free 15-minute conversation")).toBeNull();
    expect(leftoverFree("Book a free 15-minute intro call")).toBeNull();
    expect(leftoverFree("free consultation")).toBe("free consult");
    expect(leftoverFree("free consult")).toBe("free consult");
    expect(leftoverFree("Book a free call")).toBe("free call");
    expect(leftoverFree("Free AI Opportunity Map Prompt")).toBe(
      "free next to paid offer",
    );
    expect(leftoverFree("complimentary")).toBeNull();
    expect(
      leftoverFree("StorenTech won't start free", { allowNotFree: true }),
    ).toBeNull();
    expect(
      leftoverFree("Book a 15-minute intro call at no cost.", {
        allowAtNoCost: true,
      }),
    ).toBeNull();
  });

  it("fails leftover free on site pages, with contractors and blog exceptions", () => {
    const pages: { name: string; text: string; allowAtNoCost?: boolean }[] = [
      { name: "/", text: pageText(<HomePage />) },
      { name: "/services", text: pageText(<ServicesPage />) },
      { name: "/how-it-works", text: pageText(<HowItWorksPage />) },
      { name: "/opportunity", text: pageText(<OpportunityPage />) },
      { name: "/work", text: pageText(<WorkPage />) },
      { name: "/about", text: pageText(<AboutPage />) },
      { name: "/contact", text: pageText(<ContactPage />) },
      { name: "/law", text: pageText(<LawLanding />) },
      {
        name: "/contractors",
        text: pageText(<ContractorsLanding />),
        allowAtNoCost: true,
      },
      { name: "/free-ai-map", text: pageText(<FreeAiMapPage />) },
      { name: "footer", text: pageText(<Footer />) },
    ];

    for (const page of pages) {
      expect(leftoverFree(page.text, { allowAtNoCost: page.allowAtNoCost }), page.name).toBeNull();
    }

    const mapPost = getPost("what-is-an-automation-roi-analysis");
    expect(mapPost).toBeDefined();
    const blogText = pageText(
      <AutomationRoiAnalysisArticle post={mapPost!} />,
    );
    expect(leftoverFree(blogText, { allowNotFree: true })).toBeNull();
    expect(blogText).toMatch(/free 15-minute call/i);
    expect(blogText).toContain("AI Opportunity Maps start at $1,000.");
    expect(blogText.toLowerCase()).not.toContain("complimentary");
    expect(blogText).not.toContain("$2,000");
    expect(blogText).not.toContain("$3,000");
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

  it("mentions the paid 1-hour consult once on /services and once in the FAQ", () => {
    const servicesText = pageText(<ServicesPage />);
    expect(servicesText.match(/1-hour consult/g)).toHaveLength(1);
    expect(
      siteFaqs.filter((item) => item.answer.includes("1-hour consult")),
    ).toHaveLength(1);
    expect(
      siteFaqs.find((item) => item.question === "How do I get started?")?.answer,
    ).toContain("Want to talk it through in depth first? Book a paid 1-hour consult.");
    expect(pageText(<HowItWorksPage />)).not.toMatch(/1-hour consult/);
  });
});
