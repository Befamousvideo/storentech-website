import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import AboutPage from "@/app/about/page";
import BlogIndexPage from "@/app/blog/page";
import ContactPage from "@/app/contact/page";
import FreeAiMapPage from "@/app/ai-map-prompt/page";
import sitemap from "@/app/sitemap";
import HowItWorksPage from "@/app/how-it-works/page";
import OpportunityPage from "@/app/opportunity/page";
import HomePage from "@/app/page";
import PrivacyPage from "@/app/privacy/page";
import PrivacyChoicesPage from "@/app/privacy-choices/page";
import ServicesPage, { metadata as servicesMetadata } from "@/app/services/page";
import TermsPage from "@/app/terms/page";
import WorkPage from "@/app/work/page";
import { AutomationRoiAnalysisArticle } from "@/components/blog/AutomationRoiAnalysisArticle";
import { blogArticleElement } from "@/components/blog/BlogArticle";
import { ContractorsLanding } from "@/components/ContractorsLanding";
import { Footer } from "@/components/Footer";
import { LawLanding } from "@/components/law/LawLanding";
import { RestaurantsLanding } from "@/components/restaurants/RestaurantsLanding";
import { blogPosts, getPost } from "@/lib/blog";
import { servicesItemListLd } from "@/lib/services";
import {
  FREE_AI_MAP_HEADLINE,
  FREE_AI_MAP_PATH,
  FREE_AI_MAP_PROMPT,
  FREE_AI_MAP_THANK_YOU_CTA,
} from "@/lib/free-ai-map";
import {
  leftoverFree,
  leftoverPrices,
  PUBLISHED_MAP_PRICE,
} from "@/lib/leftover-free";
import {
  RESTAURANTS_META_PRICE,
  RESTAURANTS_PROMO_PRICE,
} from "@/lib/restaurants-copy";
import { buildLlmsFullTxt, llmsTxtSource } from "@/lib/llms-full";
import { servicesNavItems, site } from "@/lib/site";
import { siteFaqs } from "@/lib/site-faqs";
import { faqKnowledgeEntries } from "@/lib/faq-helper/knowledge";
import {
  bookCallReply,
  buildPaidReply,
  callTalkReply,
  getStartedReply,
  mapNotFreeReply,
} from "@/lib/chat/offer-ladder";
import {
  founderReply,
  injectionReply,
  publishedPriceReply,
  unknownReply,
} from "@/lib/chat/guardrails";
import { GOLDEN_TRAP_ANSWERS } from "@/lib/chat/trap-suite";
import { canonicalMapReply } from "@/lib/chat/map-answer";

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

function pageHtml(node: ReactElement) {
  const { container } = render(node);
  return container.innerHTML;
}

function repeatedPrice(text: string) {
  return new RegExp(
    `${PUBLISHED_MAP_PRICE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*${PUBLISHED_MAP_PRICE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
  ).test(text);
}

const PRICE_SOURCE_ROOTS = [
  "src/app",
  "src/components",
  "src/lib",
  "public/llms.txt",
  "public/llms-full.txt",
];
const PRICE_SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".txt", ".md"]);
const PRICE_SOURCE_SKIP = new Set([
  "src/lib/leftover-free.ts",
  "src/lib/leftover-free.test.tsx",
]);

function collectPriceSourceFiles(root: string, acc: string[] = []): string[] {
  const abs = join(process.cwd(), root);
  const stat = statSync(abs);
  if (stat.isFile()) {
    acc.push(abs);
    return acc;
  }
  for (const name of readdirSync(abs)) {
    const rel = join(root, name).replaceAll("\\", "/");
    if (name === "node_modules") continue;
    const child = join(process.cwd(), rel);
    const childStat = statSync(child);
    if (childStat.isDirectory()) {
      collectPriceSourceFiles(rel, acc);
    } else if (PRICE_SOURCE_EXTENSIONS.has(extname(name))) {
      acc.push(child);
    }
  }
  return acc;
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
    expect(leftoverFree("$1,000")).toBe("$1,000");
    expect(leftoverFree("a paid engagement from $1,000.")).toBe("from $1,000");
    expect(leftoverFree("The AI Opportunity Map, a paid engagement from $1,000, shows what an automation will cost to run.")).toBe(
      "from $1,000",
    );
    expect(leftoverFree("A paid AI Opportunity Map, from $1,000,")).toBe(
      "from $1,000",
    );
    expect(leftoverFree("paid work, from $1,000.")).toBe("from $1,000");
    expect(leftoverFree("Starting at $1,000.")).toBe("starting at $1,000");
    expect(leftoverFree(PUBLISHED_MAP_PRICE)).toBeNull();
    expect(leftoverPrices(PUBLISHED_MAP_PRICE)).toEqual([]);
    expect(leftoverPrices(RESTAURANTS_PROMO_PRICE)).toEqual([]);
    expect(leftoverPrices(RESTAURANTS_META_PRICE)).toEqual([]);
    expect(leftoverFree(`The ${RESTAURANTS_PROMO_PRICE} is a first step.`)).toBeNull();
    expect(leftoverFree("Book a call")).toBeNull();
    expect(leftoverFree("cookie-free")).toBe("free");
    expect(leftoverFree("error-free")).toBe("free");
    expect(leftoverFree("It's never a free sales call.")).toBe("free");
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
      { name: "/restaurants", text: pageText(<RestaurantsLanding />) },
      { name: "/ai-map-prompt", text: pageText(<FreeAiMapPage />) },
      { name: "/privacy", text: pageText(<PrivacyPage />) },
      { name: "/privacy-choices", text: pageText(<PrivacyChoicesPage />) },
      { name: "/terms", text: pageText(<TermsPage />) },
      { name: "/blog", text: pageText(<BlogIndexPage />) },
      { name: "footer", text: pageText(<Footer />) },
    ];

    for (const page of pages) {
      expect(leftoverFree(page.text), page.name).toBeNull();
      expect(page.text, page.name).not.toMatch(/\bfree\b/i);
      expect(leftoverPrices(page.text), page.name).toEqual([]);
      expect(repeatedPrice(page.text), page.name).toBe(false);
    }

    const mapPost = getPost("what-is-an-automation-roi-analysis");
    expect(mapPost).toBeDefined();
    const blogText = pageText(
      <AutomationRoiAnalysisArticle post={mapPost!} />,
    );
    expect(leftoverFree(blogText)).toBeNull();
    expect(blogText.toLowerCase()).not.toMatch(/\bfree\b/);
    expect(repeatedPrice(blogText)).toBe(false);
    expect(leftoverPrices(blogText)).toEqual([]);
    expect(blogText).toContain(PUBLISHED_MAP_PRICE);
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

  it("keeps the prompt page slug free of the word free", () => {
    expect(FREE_AI_MAP_PATH).toBe("/ai-map-prompt");
    expect(FREE_AI_MAP_PATH.toLowerCase()).not.toMatch(/\bfree\b/);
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
      `Book a call so we can learn about your business. Next is an AI Opportunity Map, and ${PUBLISHED_MAP_PRICE} Then we build the automations that pay back first, scoped from the Map.`,
    );
  });

  it("keeps the Map price phrase at most once per How-it-works step", () => {
    const price = site.offer.priceLine;
    const views = [
      { name: "/how-it-works", node: <HowItWorksPage /> },
      { name: "/", node: <HomePage /> },
      { name: "/services", node: <ServicesPage /> },
    ];

    for (const view of views) {
      const { container, unmount } = render(view.node);
      const rows = [...container.querySelectorAll(".engagement-row")];
      expect(rows, view.name).toHaveLength(3);

      for (const row of rows) {
        const title = row.querySelector("h3")?.textContent ?? "";
        const count = (row.textContent ?? "").split(price).length - 1;
        expect(count, `${view.name} ${title}`).toBeLessThanOrEqual(1);
      }

      if (view.name === "/how-it-works") {
        const step2 = rows.find(
          (row) => row.querySelector(".n")?.textContent === "02",
        );
        expect((step2?.textContent ?? "").split(price).length - 1).toBe(1);
      }

      unmount();
    }
  });

  it("keeps DGX off every rendered public page, metadata, and structured data", () => {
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
      { name: "/restaurants", text: pageText(<RestaurantsLanding />) },
      { name: "/ai-map-prompt", text: pageText(<FreeAiMapPage />) },
      { name: "/blog", text: pageText(<BlogIndexPage />) },
      { name: "/privacy", text: pageText(<PrivacyPage />) },
      { name: "/privacy-choices", text: pageText(<PrivacyChoicesPage />) },
      { name: "/terms", text: pageText(<TermsPage />) },
      { name: "footer", text: pageText(<Footer />) },
    ];

    for (const page of pages) {
      expect(page.text, page.name).not.toMatch(/\bDGX\b/);
    }

    for (const post of blogPosts) {
      const article = blogArticleElement(post);
      expect(article, post.slug).not.toBeNull();
      expect(pageText(article!), post.slug).not.toMatch(/\bDGX\b/);
      expect(JSON.stringify(post.faqs), post.slug).not.toMatch(/\bDGX\b/);
      expect(post.description, post.slug).not.toMatch(/\bDGX\b/);
      expect(post.title, post.slug).not.toMatch(/\bDGX\b/);
    }

    expect(JSON.stringify(servicesMetadata)).not.toMatch(/\bDGX\b/);
    expect(JSON.stringify(servicesItemListLd())).not.toMatch(/\bDGX\b/);
    expect(buildLlmsFullTxt()).not.toMatch(/\bDGX\b/);
  });

  it("keeps public HTML, sitemap, llms files, and metadata free of the word free", () => {
    const pages: { name: string; node: ReactElement }[] = [
      { name: "/", node: <HomePage /> },
      { name: "/services", node: <ServicesPage /> },
      { name: "/how-it-works", node: <HowItWorksPage /> },
      { name: "/opportunity", node: <OpportunityPage /> },
      { name: "/work", node: <WorkPage /> },
      { name: "/about", node: <AboutPage /> },
      { name: "/contact", node: <ContactPage /> },
      { name: "/law", node: <LawLanding /> },
      { name: "/contractors", node: <ContractorsLanding /> },
      { name: "/restaurants", node: <RestaurantsLanding /> },
      { name: "/ai-map-prompt", node: <FreeAiMapPage /> },
      { name: "/privacy", node: <PrivacyPage /> },
      { name: "/privacy-choices", node: <PrivacyChoicesPage /> },
      { name: "/terms", node: <TermsPage /> },
      { name: "/blog", node: <BlogIndexPage /> },
      { name: "footer", node: <Footer /> },
    ];

    for (const page of pages) {
      const html = pageHtml(page.node);
      expect(html, page.name).not.toMatch(/\bfree\b/i);
      expect(leftoverPrices(html), page.name).toEqual([]);
      expect(repeatedPrice(html), page.name).toBe(false);
    }

    for (const post of blogPosts) {
      const article = blogArticleElement(post);
      expect(article, post.slug).not.toBeNull();
      const html = pageHtml(article!);
      expect(html, post.slug).not.toMatch(/\bfree\b/i);
      expect(leftoverPrices(html), post.slug).toEqual([]);
      expect(repeatedPrice(html), post.slug).toBe(false);
    }

    const llms = llmsTxtSource();
    const full = buildLlmsFullTxt();
    const sitemapBlob = JSON.stringify(sitemap());
    const metaBlob = JSON.stringify(servicesMetadata);

    for (const [name, text] of [
      ["llms.txt", llms],
      ["llms-full.txt", full],
      ["sitemap", sitemapBlob],
      ["services metadata", metaBlob],
    ] as const) {
      expect(text, name).not.toMatch(/\bfree\b/i);
      expect(repeatedPrice(text), name).toBe(false);
    }

    expect(llms).toContain("/ai-map-prompt");
    expect(llms).not.toContain("/free-ai-map");
    expect(full).toContain("/ai-map-prompt");
    expect(full).not.toContain("/free-ai-map");
    expect(sitemapBlob).toContain("/ai-map-prompt");
    expect(sitemapBlob).not.toContain("/free-ai-map");
    expect(leftoverPrices(full)).toEqual([]);
    expect(leftoverPrices(llms)).toEqual([]);
  });

  it("keeps chatbot visitor answers off the word free, source lines, and extra prices", () => {
    const copies: Array<[string, string]> = [
      ["callTalkReply", callTalkReply()],
      ["bookCallReply", bookCallReply()],
      ["mapNotFreeReply", mapNotFreeReply()],
      ["buildPaidReply", buildPaidReply()],
      ["getStartedReply", getStartedReply()],
      ["canonicalMapReply", canonicalMapReply()],
      ["publishedPriceReply", publishedPriceReply()],
      ["unknownReply", unknownReply()],
      ["injectionReply", injectionReply()],
      ["founderReply", founderReply()],
    ];
    for (const entry of faqKnowledgeEntries) {
      copies.push([`faq:${entry.id}`, entry.answer]);
    }
    for (const [id, answer] of Object.entries(GOLDEN_TRAP_ANSWERS)) {
      copies.push([`golden:${id}`, answer]);
    }

    for (const [label, text] of copies) {
      expect(text, label).not.toMatch(/\bfree\b/i);
      expect(text, label).not.toMatch(/^\s*source\s*:/im);
      expect(text, label).not.toMatch(/\b(?:knowledge|entry)[ -]?version\b/i);
      expect(text, label).not.toMatch(/\b\d{4}-\d{2}-\d{2}\.preview/i);
      expect(leftoverPrices(text), label).toEqual([]);
      expect(repeatedPrice(text), label).toBe(false);
      expect(text, label).not.toMatch(/\bDGX\b/);
      expect(text, label).not.toMatch(/\bOpp\b/);
      expect(text, label).not.toMatch(/\bROIA\b/);
    }
  });

  it("fails source copy that uses from $1,000 instead of the published price phrase", () => {
    const files = PRICE_SOURCE_ROOTS.flatMap((root) =>
      collectPriceSourceFiles(root),
    );
    expect(files.length).toBeGreaterThan(10);

    for (const file of files) {
      const label = relative(process.cwd(), file).replaceAll("\\", "/");
      if (PRICE_SOURCE_SKIP.has(label)) continue;
      const text = readFileSync(file, "utf8");
      expect(text, label).not.toMatch(/from\s+\$\s?1,?000/i);
      expect(text, label).not.toMatch(/from\s+\$\s?1000\b/i);
      expect(text, label).not.toMatch(/paid engagement from\s+\$/i);
      expect(text, label).not.toMatch(/paid work,\s*from\s+\$/i);
      expect(text, label).not.toMatch(/a paid (?:AI )?Opportunity Map,\s*from/i);
    }
  });
});
