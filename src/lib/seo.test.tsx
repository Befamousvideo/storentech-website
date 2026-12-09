import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AboutPage from "@/app/about/page";
import BlogPostPage, { generateMetadata } from "@/app/blog/[slug]/page";
import ContactPage from "@/app/contact/page";
import FreeAiMapPage from "@/app/ai-map-prompt/page";
import HowItWorksPage, {
  metadata as howItWorksMetadata,
} from "@/app/how-it-works/page";
import LawPage from "@/app/law/page";
import OpportunityPage, {
  metadata as opportunityMetadata,
} from "@/app/opportunity/page";
import HomePage from "@/app/page";
import { metadata as privacyMetadata } from "@/app/privacy/page";
import ServicesPage from "@/app/services/page";
import { metadata as termsMetadata } from "@/app/terms/page";
import WorkPage from "@/app/work/page";
import { ContractorsLanding } from "@/components/ContractorsLanding";
import { usePathname } from "next/navigation";
import { SiteChrome } from "@/components/SiteChrome";
import { blogJsonLdDate, blogPosts, getPost, postPath, postUrl } from "@/lib/blog";
import { HOME_JSON_LD_DESCRIPTION, homeHowItWorks } from "@/lib/home";
import {
  RELATED_POST_COUNT,
  SITE_FALLBACK_OG_IMAGE,
  blogPostJsonLdImage,
  blogPostOgImages,
  breadcrumbListLd,
  contractorsBreadcrumbLd,
  contractorsServiceLd,
  organizationLd,
  professionalServiceLd,
  relatedPostsFor,
  siteFallbackOgImages,
} from "@/lib/seo";
import { siteFaqs } from "@/lib/site-faqs";
import { mapValue, site } from "@/lib/site";

const phonePattern = /\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const placeholderPattern =
  /\bTODO\b|\bTBD\b|lorem ipsum|placeholder copy|\[insert|\bXXX\b/i;

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>(
    "next/navigation",
  );
  return {
    ...actual,
    usePathname: vi.fn(() => "/"),
    useSearchParams: vi.fn(() => new URLSearchParams()),
  };
});

const SCHEDULED_UNMERGED_SLUGS = [] as const;

function jsonLdBlocks(container: HTMLElement) {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].map(
    (node) => JSON.parse(node.textContent ?? "{}") as Record<string, unknown>,
  );
}

function topLevelTypes(blocks: Record<string, unknown>[]) {
  return blocks.flatMap((block) => {
    const type = block["@type"];
    return Array.isArray(type) ? type : [type];
  });
}

function assertNoPii(label: string, text: string) {
  expect(text, label).not.toContain("tel:");
  expect(text, label).not.toContain("mailto:");
  expect(text, label).not.toContain("buy.stripe.com");
  expect(text, label).not.toMatch(emailPattern);
  expect(text, label).not.toMatch(phonePattern);
}

describe("SEO-1: homepage canonical and Organization", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue("/");
  });

  it("keeps the root layout self-canonical and does not invent homepage meta description", () => {
    const layoutSource = readFileSync(
      join(process.cwd(), "src/app/layout.tsx"),
      "utf8",
    );
    expect(layoutSource).toContain("canonical: \"/\"");
    expect(layoutSource).toContain("description: site.description");
    expect(layoutSource).not.toMatch(placeholderPattern);
  });

  it("renders ProfessionalService and FAQPage schema on the homepage without duplicating types", () => {
    const { container } = render(<HomePage />);
    const blocks = jsonLdBlocks(container);
    const types = topLevelTypes(blocks);
    expect(types).toEqual(["ProfessionalService", "FAQPage"]);
    expect(new Set(types).size).toBe(types.length);
    expect(
      blocks.find((block) => block["@type"] === "ProfessionalService"),
    ).toEqual(professionalServiceLd());
    expect(professionalServiceLd().description).toBe(HOME_JSON_LD_DESCRIPTION);
    expect(professionalServiceLd()).not.toHaveProperty("telephone");
    expect(professionalServiceLd()).not.toHaveProperty("email");
    expect(professionalServiceLd()).not.toHaveProperty("price");
    expect(organizationLd().name).toBe("StorenTech AI");
    expect(organizationLd()).not.toHaveProperty("telephone");
    expect(organizationLd()).not.toHaveProperty("email");
    const faq = blocks.find((block) => block["@type"] === "FAQPage") as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(faq.mainEntity).toHaveLength(siteFaqs.length);
    assertNoPii("homepage json-ld", JSON.stringify(blocks).replace(/\$1,000/g, ""));
  });

  it("does not duplicate schema types when homepage chrome and page JSON-LD render together", () => {
    const { container } = render(
      <SiteChrome>
        <HomePage />
      </SiteChrome>,
    );
    const types = topLevelTypes(jsonLdBlocks(container));
    expect(types).toEqual(["ProfessionalService", "FAQPage"]);
    expect(new Set(types).size).toBe(types.length);
    expect(JSON.stringify(jsonLdBlocks(container))).not.toContain('"price":"1000"');
    expect(JSON.stringify(jsonLdBlocks(container))).not.toContain("priceRange");
  });

  it("uses the homepage ProfessionalService block on inner pages, without LocalBusiness pricing", () => {
    vi.mocked(usePathname).mockReturnValue("/about");
    const { container } = render(
      <SiteChrome>
        <div />
      </SiteChrome>,
    );
    const blocks = jsonLdBlocks(container);
    expect(blocks).toEqual([professionalServiceLd()]);
    expect(blocks[0]).not.toHaveProperty("priceRange");
    expect(blocks[0]).not.toHaveProperty("price");
    expect(blocks[0]).not.toHaveProperty("offers");
    expect(blocks[0]).not.toHaveProperty("telephone");
    expect(blocks[0]).not.toHaveProperty("email");
    expect(JSON.stringify(blocks)).not.toContain("Ask Sarah anything");
    assertNoPii("chrome json-ld", JSON.stringify(blocks));
  });
});

describe("SEO-1: Open Graph images", () => {
  it("uses the existing generated site image as the fallback", () => {
    expect(SITE_FALLBACK_OG_IMAGE.url).toBe("/opengraph-image");
    expect(siteFallbackOgImages()).toEqual([
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "StorenTech AI",
        type: "image/png",
      },
    ]);
  });

  it("adds the site fallback og:image on opportunity, privacy, and terms", () => {
    expect(opportunityMetadata.openGraph?.images).toEqual(siteFallbackOgImages());
    expect(opportunityMetadata.twitter?.images).toEqual(siteFallbackOgImages());
    expect(opportunityMetadata.description).toBe(
      `${mapValue.lede} ${site.offer.priceLine}`,
    );
    expect(privacyMetadata.openGraph?.images).toEqual(siteFallbackOgImages());
    expect(termsMetadata.openGraph?.images).toEqual(siteFallbackOgImages());
    expect(String(opportunityMetadata.description)).not.toMatch(placeholderPattern);
    expect(String(privacyMetadata.description)).not.toMatch(placeholderPattern);
    expect(String(termsMetadata.description)).not.toMatch(placeholderPattern);
  });

  it("gives /how-it-works its own og:title, og:url, and twitter tags", () => {
    expect(howItWorksMetadata.alternates?.canonical).toBe("/how-it-works");
    expect(howItWorksMetadata.openGraph?.url).toBe("/how-it-works");
    expect(howItWorksMetadata.openGraph?.title).toBe(
      `${homeHowItWorks.heading} · StorenTech AI`,
    );
    expect(howItWorksMetadata.twitter?.title).toBe(
      `${homeHowItWorks.heading} · StorenTech AI`,
    );
    expect(howItWorksMetadata.openGraph?.title).not.toBe(
      "StorenTech AI — AI Opportunity Map",
    );
  });
});

describe("SEO-1: blog Article JSON-LD, og:image, and related posts", () => {
  it("does not cherry-pick unmerged scheduled law/office posts", () => {
    const slugs = blogPosts.map((post) => post.slug);
    for (const slug of SCHEDULED_UNMERGED_SLUGS) {
      expect(slugs).not.toContain(slug);
      expect(getPost(slug)).toBeUndefined();
    }
  });

  it("emits BlogPosting+Article JSON-LD with required fields and an image for every live post", async () => {
    expect(blogPosts.length).toBeGreaterThanOrEqual(2);

    for (const post of blogPosts) {
      const metadata = await generateMetadata({
        params: Promise.resolve({ slug: post.slug }),
      });
      expect(metadata.description, post.slug).toBe(post.description);
      expect(post.description, post.slug).not.toMatch(placeholderPattern);
      expect(metadata.openGraph?.images, post.slug).toEqual(blogPostOgImages(post));
      expect(metadata.twitter?.images, post.slug).toEqual(blogPostOgImages(post));
      expect(blogPostOgImages(post).length, post.slug).toBeGreaterThan(0);

      const page = await BlogPostPage({
        params: Promise.resolve({ slug: post.slug }),
      });
      const view = render(page);
      const { container } = view;
      const blocks = jsonLdBlocks(container);
      const types = topLevelTypes(blocks);
      expect(new Set(types).size, post.slug).toBe(types.length);

      const article = blocks.find((block) => {
        const type = block["@type"];
        return (
          Array.isArray(type) &&
          type.includes("BlogPosting") &&
          type.includes("Article")
        );
      });
      expect(article, post.slug).toMatchObject({
        headline: post.title,
        datePublished: blogJsonLdDate(post.datePublished),
        dateModified: blogJsonLdDate(post.datePublished),
        url: postUrl(post.slug),
        author: { "@type": "Person", name: site.founder.name },
        publisher: { "@type": "Organization", name: site.name, url: site.url },
        image: blogPostJsonLdImage(post),
      });
      expect(article?.datePublished, post.slug).toMatch(
        /^\d{4}-\d{2}-\d{2}T08:00:00[+-]\d{2}:\d{2}$/,
      );
      expect(article?.image, post.slug).toBeTruthy();

      const related = relatedPostsFor(post.slug);
      expect(related.length, post.slug).toBe(RELATED_POST_COUNT);
      expect(related.map((item) => item.slug), post.slug).not.toContain(post.slug);
      expect(new Set(related.map((item) => item.slug)).size, post.slug).toBe(
        related.length,
      );
      for (const item of related) {
        expect(blogPosts.some((live) => live.slug === item.slug), item.slug).toBe(
          true,
        );
        expect(SCHEDULED_UNMERGED_SLUGS, item.slug).not.toContain(item.slug);
      }

      const relatedSection = container.querySelector(".related-posts");
      const heading = relatedSection?.querySelector("h2");
      expect(heading, post.slug).toHaveTextContent("Related posts");
      const relatedLinks = [
        ...container.querySelectorAll(".related-posts-list a"),
      ];
      expect(relatedLinks).toHaveLength(related.length);
      expect(relatedLinks.map((link) => link.getAttribute("href"))).toEqual(
        related.map((item) => postPath(item.slug)),
      );
      expect(relatedLinks.map((link) => link.textContent)).toEqual(
        related.map((item) => item.title),
      );

      const cta = container.querySelector("a.btn-solid");
      expect(cta, post.slug).toBeTruthy();
      expect(cta?.closest(".related-posts"), post.slug).toBeNull();

      assertNoPii(`${post.slug} json-ld`, JSON.stringify(blocks));
      assertNoPii(
        `${post.slug} related`,
        relatedSection?.innerHTML ?? "",
      );
      view.unmount();
    }
  });

  it("wraps related posts through the live catalog without self links", () => {
    const last = blogPosts[blogPosts.length - 1];
    const related = relatedPostsFor(last.slug);
    expect(related.map((post) => post.slug)).toEqual(
      blogPosts.slice(0, RELATED_POST_COUNT).map((post) => post.slug),
    );
  });
});

describe("SEO: /contractors Service and BreadcrumbList", () => {
  it("matches the service-page pattern with Home > Contractors absolute URLs", () => {
    const service = contractorsServiceLd();
    const crumbs = contractorsBreadcrumbLd();

    expect(service).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Service",
      name: "AI Phone Agent for SoCal Contractors",
      url: "https://www.storentechai.com/contractors",
      provider: {
        "@type": "Organization",
        name: site.name,
        url: site.url,
      },
    });
    expect(service).not.toHaveProperty("telephone");
    expect(service).not.toHaveProperty("email");
    expect(service).not.toHaveProperty("offers");

    expect(crumbs).toEqual(
      breadcrumbListLd([
        { name: "Home", url: "https://www.storentechai.com" },
        {
          name: "Contractors",
          url: "https://www.storentechai.com/contractors",
        },
      ]),
    );
    expect(crumbs.itemListElement[0].item).toBe(
      "https://www.storentechai.com",
    );
    expect(crumbs.itemListElement[1].item).toBe(
      "https://www.storentechai.com/contractors",
    );
    assertNoPii("contractors json-ld", JSON.stringify([service, crumbs]));
  });
});

const BANNED_JSON_LD_KEYS = [
  "priceRange",
  "price",
  "offers",
  "telephone",
  "email",
] as const;

function bannedJsonLdKeys(value: unknown, path = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      bannedJsonLdKeys(item, `${path}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => {
      const here = path ? `${path}.${key}` : key;
      if ((BANNED_JSON_LD_KEYS as readonly string[]).includes(key)) {
        return [here];
      }
      return bannedJsonLdKeys(child, here);
    });
  }
  return [];
}

describe("JSON-LD must not include price or contact fields", () => {
  it("fails if any JSON-LD on any page contains priceRange, price, offers, telephone or email", async () => {
    const pages: { path: string; node: ReactNode }[] = [
      { path: "/", node: <HomePage /> },
      { path: "/services", node: <ServicesPage /> },
      { path: "/how-it-works", node: <HowItWorksPage /> },
      { path: "/ai-map-prompt", node: <FreeAiMapPage /> },
      { path: "/opportunity", node: <OpportunityPage /> },
      { path: "/about", node: <AboutPage /> },
      { path: "/contact", node: <ContactPage /> },
      { path: "/work", node: <WorkPage /> },
      { path: "/contractors", node: <ContractorsLanding /> },
      { path: "/law", node: <LawPage /> },
    ];

    for (const page of pages) {
      vi.mocked(usePathname).mockReturnValue(page.path);
      const view = render(<SiteChrome>{page.node}</SiteChrome>);
      expect(
        bannedJsonLdKeys(jsonLdBlocks(view.container)),
        page.path,
      ).toEqual([]);
      view.unmount();
    }

    const mapSlug = "what-is-an-automation-roi-analysis";
    vi.mocked(usePathname).mockReturnValue(`/blog/${mapSlug}`);
    const mapPage = await BlogPostPage({
      params: Promise.resolve({ slug: mapSlug }),
    });
    const blogView = render(<SiteChrome>{mapPage}</SiteChrome>);
    expect(
      bannedJsonLdKeys(jsonLdBlocks(blogView.container)),
      `/blog/${mapSlug}`,
    ).toEqual([]);
    expect(JSON.stringify(jsonLdBlocks(blogView.container))).not.toContain(
      "Ask Sarah anything",
    );
    blogView.unmount();
  });
});
