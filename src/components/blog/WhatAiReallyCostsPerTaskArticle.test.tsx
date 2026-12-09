import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BlogIndexPage from "@/app/blog/page";
import BlogPostPage, { generateMetadata } from "@/app/blog/[slug]/page";
import sitemap from "@/app/sitemap";
import { WhatAiReallyCostsPerTaskArticle } from "@/components/blog/WhatAiReallyCostsPerTaskArticle";
import {
  blogJsonLdDate,
  blogPosts,
  getPost,
  postPath,
  postUrl,
  whatAiReallyCostsPerTaskFaqs,
} from "@/lib/blog";
import { BOOKING_CTA_HREF, site } from "@/lib/site";

const slug = "what-ai-really-costs-per-task";
const post = getPost(slug);

const articleSource = readFileSync(
  join(
    process.cwd(),
    "src/components/blog/WhatAiReallyCostsPerTaskArticle.tsx",
  ),
  "utf8",
);
const llmsSource = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const opportunitySource = readFileSync(
  join(process.cwd(), "src/app/opportunity/page.tsx"),
  "utf8",
);

const phonePattern = /\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

const title = "What AI Really Costs Per Task, and How to Keep It Predictable";
const metaTitle = "What AI Costs Per Task, and How to Keep It Predictable";
const description =
  "Worried an AI bill will balloon? See what a task really costs to run, how to track cost per result, and how an AI Opportunity Map keeps spend predictable.";
const openRouterModelsUrl = "https://openrouter.ai/models";

function assertNoClass107ContactOrPay(label: string, text: string) {
  expect(text, label).not.toContain("tel:");
  expect(text, label).not.toContain("mailto:");
  expect(text, label).not.toContain("buy.stripe.com");
  expect(text, label).not.toContain("/pay");
  expect(text, label).not.toMatch(emailPattern);
  expect(text, label).not.toMatch(phonePattern);
}

describe("What AI really costs per task blog post", () => {
  it("is registered first with the approved slug, title, meta, date, and three FAQs", () => {
    expect(post?.slug).toBe(slug);
    expect(post?.title).toBe(title);
    expect(post?.metaTitle).toBe(metaTitle);
    expect(post?.metaTitle.length).toBe(54);
    expect(post?.description).toBe(description);
    expect(post?.description.length).toBe(154);
    expect(post?.description.length).toBeLessThanOrEqual(155);
    expect(post?.datePublished).toBe("2026-12-02");
    expect(post?.faqs).toEqual(whatAiReallyCostsPerTaskFaqs);
    expect(post?.faqs).toHaveLength(3);
    expect(blogPosts[3]?.slug).toBe(slug);
    expect(postPath(slug)).toBe("/blog/what-ai-really-costs-per-task");
    expect(post?.hero).toBeUndefined();
    expect(post?.ogImage).toBeUndefined();
    expect(post?.indexCta).toBe("Read the post");
  });

  it("appears on the blog index, in llms.txt, and in the sitemap", () => {
    const index = render(<BlogIndexPage />);
    const indexHtml = index.container.innerHTML;
    expect(indexHtml).toContain('href="/blog/what-ai-really-costs-per-task"');
    expect(indexHtml).toContain(title);
    expect(indexHtml).toContain(description);
    expect(indexHtml).toContain('datetime="2026-12-02"');
    index.unmount();

    expect(llmsSource).toContain(
      "https://www.storentechai.com/blog/what-ai-really-costs-per-task",
    );
    expect(llmsSource.indexOf(slug)).toBeLessThan(
      llmsSource.indexOf("ai-outbound-callbacks-what-to-settle-first"),
    );

    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${site.url}/blog/what-ai-really-costs-per-task`);
    expect(urls).toContain(postUrl(slug));

    const entry = sitemap().find((item) => item.url.endsWith(`/blog/${slug}`));
    expect(entry?.lastModified).toEqual(new Date("2026-12-02"));
  });

  it("sets canonical, title, and description with the site fallback Open Graph image", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug }),
    });

    expect(metadata.title).toEqual({ absolute: post?.metaTitle });
    expect(metadata.description).toBe(description);
    expect(metadata.alternates).toEqual({
      canonical: "/blog/what-ai-really-costs-per-task",
    });
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      title: post?.metaTitle,
      description,
      url: "/blog/what-ai-really-costs-per-task",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: "StorenTech AI",
          type: "image/png",
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: post?.metaTitle,
      description,
      images: [
        {
          url: "/opengraph-image",
        },
      ],
    });
  });

  it("builds Article and FAQPage JSON-LD from the same three visible Q&As", async () => {
    const page = await BlogPostPage({
      params: Promise.resolve({ slug }),
    });
    const { container } = render(page);
    const blocks = [
      ...container.querySelectorAll('script[type="application/ld+json"]'),
    ].map((node) => JSON.parse(node.textContent ?? "{}") as Record<string, unknown>);

    const article = blocks.find((block) => {
      const type = block["@type"];
      return (
        Array.isArray(type) &&
        type.includes("BlogPosting") &&
        type.includes("Article")
      );
    });
    const faq = blocks.find((block) => block["@type"] === "FAQPage");

    expect(article).toMatchObject({
      headline: title,
      description,
      datePublished: blogJsonLdDate("2026-12-02"),
      dateModified: blogJsonLdDate("2026-12-02"),
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": postUrl(slug),
      },
      url: postUrl(slug),
      author: { "@type": "Person", name: site.founder.name },
      publisher: { "@type": "Organization", name: site.name, url: site.url },
      image: {
        "@type": "ImageObject",
        url: `${site.url}/opengraph-image`,
        width: 1200,
        height: 630,
      },
    });

    const mainEntity = faq?.mainEntity as Array<{
      name: string;
      acceptedAnswer: { text: string };
    }>;
    expect(mainEntity).toHaveLength(3);
    expect(mainEntity.map((item) => item.name)).toEqual(
      whatAiReallyCostsPerTaskFaqs.map((item) => item.question),
    );
    expect(mainEntity.map((item) => item.acceptedAnswer.text)).toEqual(
      whatAiReallyCostsPerTaskFaqs.map((item) => item.answer),
    );

    const encoded = JSON.stringify(blocks);
    assertNoClass107ContactOrPay("json-ld", encoded);
    expect(encoded).not.toMatch(/HowTo/);
    expect(encoded).not.toMatch(/ROIA/);
  });

  it("keeps draft notes, Part 2 heading, and Class 107 contact details out of the article", () => {
    expect(articleSource).not.toMatch(
      /DRAFT|Tony Traffic|Mary Marketer|DO NOT PUBLISH|Notion|Vincent|FOR LATER|Predictable AI costs/,
    );
    expect(articleSource).not.toContain("<!--");
    expect(articleSource).not.toContain("https\\:");
    expect(articleSource).not.toMatch(/ROIA/);
    expect(articleSource).not.toMatch(/HowTo/);
    assertNoClass107ContactOrPay("article source", articleSource);
    expect(articleSource).toContain("MapValueCard");
    expect(articleSource).toContain('href="/opportunity"');
    expect(articleSource).toContain('href="/blog/ai-agent-cost-controls"');
    expect(articleSource).toContain(openRouterModelsUrl);
    expect(articleSource).toContain("OpenRouter");
    expect(articleSource).toContain("OpenCode");
    expect(articleSource).not.toMatch(/href=\{[^}]*OpenRouter/);
    expect(articleSource).not.toContain("https://opencode");
    expect(opportunitySource).toContain("Predictable AI costs");
    expect(opportunitySource).toContain("{site.offer.priceLine}");
    expect(opportunitySource).not.toMatch(/from\s+\$\s?1,?000/i);
    expect(opportunitySource).not.toMatch(/paid engagement from/i);
    expect(articleSource).not.toMatch(/from\s+\$\s?1,?000/i);
    expect(articleSource).not.toMatch(/paid work,\s*from/i);
    expect(opportunitySource).toContain('href="/blog/what-ai-really-costs-per-task"');
  });

  it("renders the approved body, source link, internal links, CTAs, and FAQ", () => {
    expect(post).toBeDefined();
    const { container, getByRole } = render(
      <WhatAiReallyCostsPerTaskArticle post={post!} />,
    );
    const html = container.innerHTML;
    const text = (container.textContent ?? "").replace(/\s+/g, " ");

    expect(getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(
      getByRole("heading", { level: 2, name: "Common questions" }),
    ).toBeInTheDocument();

    expect(text).toContain(
      "You're looking at AI for a real job in the business: answering tickets, qualifying leads, or clearing a pile of follow-ups. The demo looks clean. Then a quieter question shows up: what happens to the bill once this runs every day?",
    );
    expect(text).toContain(
      "That worry is fair. A lot of software costs a flat monthly fee. AI often does not. Cost depends on how much work the model does, and on which model you give the job to. If every task, simple or hard, goes to the same expensive model, the bill can climb faster than the results.",
    );
    expect(text).toContain("What an AI job actually costs to run");
    expect(text).toContain(
      "That pricing model is sometimes called token economics: AI providers charge by the amount of text a model reads and writes.",
    );
    expect(text).toContain(
      "Public model catalogs show a wide spread: cheaper models can cost a small fraction of the top models per task.",
    );
    expect(text).toContain("Match each job to the right model");
    expect(text).toContain(
      "Route each task to the right model through one door",
    );
    expect(text).toContain(
      "For example, a developer we know who builds streaming TV apps for a broadcast station routes each task to the right model through one API service such as OpenRouter, using tools like OpenCode.",
    );
    expect(text).toContain("Track cost per result, not just the monthly bill");
    expect(text).toContain("See the running cost next to the return");
    expect(text).toContain("Book an AI Opportunity Map");
    expect(text).toContain("You keep the report.");

    const source = container.querySelector(`a[href="${openRouterModelsUrl}"]`);
    expect(source).toHaveTextContent("Public model catalogs");
    expect(source).toHaveAttribute("target", "_blank");
    expect(source).toHaveAttribute("rel", "noopener noreferrer");

    const related = container.querySelector(
      'a[href="/blog/ai-agent-cost-controls"]',
    );
    expect(related).toHaveTextContent("What Does It Cost to Run an AI Agent?");

    const opportunity = container.querySelector('a[href="/opportunity"]');
    expect(opportunity).toHaveTextContent("AI Opportunity Map");

    const cta = container.querySelector("a.btn-solid");
    expect(cta).toHaveAttribute("href", site.interviewCtaHref);
    expect(cta).toHaveTextContent(site.offer.interviewCta);
    const booking = [...container.querySelectorAll("a.btn")].find(
      (node) => node.getAttribute("href") === BOOKING_CTA_HREF,
    );
    expect(booking).toHaveTextContent(site.offer.bookingCta);

    expect(html).toContain('href="/opportunity"');
    expect(html).toContain('href="/blog/ai-agent-cost-controls"');
    expect((html.match(/href="\/opportunity"/g) ?? []).length).toBeGreaterThanOrEqual(
      1,
    );

    const dollars = [
      ...new Set(
        (html.match(/\$[\d,]+(?:–\$[\d,]+)?/g) ?? []).map((item) =>
          item.replace(/,$/, ""),
        ),
      ),
    ].sort();
    expect(dollars).toEqual(["$1,000"]);

    expect(html).not.toContain("tel:");
    expect(html).not.toContain("mailto:");
    expect(html).not.toContain("https\\:");
    expect(html).not.toMatch(/ROIA/);
    expect(html).not.toMatch(/HowTo/);
    expect(html).not.toMatch(emailPattern);
    expect(html).not.toMatch(phonePattern);
    expect(text).not.toMatch(
      /DRAFT|Tony Traffic|Mary Marketer|DO NOT PUBLISH|Notion Tasks|Vincent|FOR LATER/,
    );

    for (const item of whatAiReallyCostsPerTaskFaqs) {
      expect(text).toContain(item.question);
      expect(text).toContain(item.answer);
    }

    const openRouterAnchors = [...container.querySelectorAll("a")].filter(
      (node) => (node.textContent ?? "").includes("OpenRouter"),
    );
    expect(openRouterAnchors).toHaveLength(0);
    const openCodeAnchors = [...container.querySelectorAll("a")].filter(
      (node) => (node.textContent ?? "").includes("OpenCode"),
    );
    expect(openCodeAnchors).toHaveLength(0);
  });
});
