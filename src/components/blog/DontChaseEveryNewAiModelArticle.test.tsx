import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BlogIndexPage from "@/app/blog/page";
import BlogPostPage, { generateMetadata } from "@/app/blog/[slug]/page";
import sitemap from "@/app/sitemap";
import { DontChaseEveryNewAiModelArticle } from "@/components/blog/DontChaseEveryNewAiModelArticle";
import {
  blogJsonLdDate,
  blogPosts,
  dontChaseEveryNewAiModelFaqs,
  getPost,
  postPath,
  postUrl,
} from "@/lib/blog";
import { BOOKING_CTA_HREF } from "@/lib/site";

const slug = "dont-chase-every-new-ai-model";
const post = getPost(slug);
const title =
  "Don't Chase Every New AI Model: How to Pick (and Stick With) What Works";
const metaTitle = "How to Choose an AI Model for Your Small Business";
const description =
  "New AI models keep arriving. See how an Orange County small business can pick one based on its own work and switch only for a good reason.";
const reportUrl = "https://openrouter.ai/state-of-ai/2026";

const articleSource = readFileSync(
  join(
    process.cwd(),
    "src/components/blog/DontChaseEveryNewAiModelArticle.tsx",
  ),
  "utf8",
);
const llmsSource = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");

describe("Don't chase every new AI model blog post", () => {
  it("is registered first with the approved slug, title, meta, date, and three FAQs", () => {
    expect(post?.slug).toBe(slug);
    expect(post?.title).toBe(title);
    expect(post?.metaTitle).toBe(metaTitle);
    expect(post?.metaTitle.length).toBe(49);
    expect(post?.description).toBe(description);
    expect(post?.description.length).toBeLessThanOrEqual(155);
    expect(post?.datePublished).toBe("2026-12-31");
    expect(post?.faqs).toEqual(dontChaseEveryNewAiModelFaqs);
    expect(post?.faqs).toHaveLength(3);
    expect(blogPosts[0]?.slug).toBe(slug);
    expect(postPath(slug)).toBe(`/blog/${slug}`);
    expect(post?.hero).toBeUndefined();
    expect(post?.ogImage).toBeUndefined();
    expect(post?.indexCta).toBe("Read the post");
  });

  it("appears on the blog index, in llms.txt, and in the sitemap", () => {
    const index = render(<BlogIndexPage />);
    const indexHtml = index.container.innerHTML;
    expect(indexHtml).toContain(`href="/blog/${slug}"`);
    expect(indexHtml).toContain(title);
    expect(indexHtml).toContain(description);
    expect(indexHtml).toContain('datetime="2026-12-31"');
    index.unmount();

    expect(llmsSource).toContain(`https://www.storentechai.com/blog/${slug}`);
    expect(llmsSource.indexOf(slug)).toBeLessThan(
      llmsSource.indexOf("ai-got-84-percent-cheaper-in-2026"),
    );

    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(postUrl(slug));
    const entry = sitemap().find((item) => item.url.endsWith(`/blog/${slug}`));
    expect(entry?.lastModified).toEqual(new Date("2026-12-31"));
  });

  it("sets canonical, title, and description", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug }),
    });
    expect(metadata.title).toEqual({ absolute: post?.metaTitle });
    expect(metadata.description).toBe(description);
    expect(metadata.alternates).toEqual({ canonical: `/blog/${slug}` });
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
      return Array.isArray(type) && type.includes("BlogPosting");
    });
    const faq = blocks.find((block) => block["@type"] === "FAQPage");
    expect(article).toMatchObject({
      headline: title,
      description,
      datePublished: blogJsonLdDate("2026-12-31"),
      url: postUrl(slug),
    });
    const mainEntity = faq?.mainEntity as Array<{ name: string }>;
    expect(mainEntity.map((item) => item.name)).toEqual(
      dontChaseEveryNewAiModelFaqs.map((item) => item.question),
    );
  });

  it("keeps draft notes and reviewer comments out of the published article", () => {
    expect(articleSource).not.toContain("DRAFT");
    expect(articleSource).not.toMatch(/reviewer notes|Mary-2|DO NOT PUBLISH/);
    expect(articleSource).toContain(reportUrl);
    expect(articleSource).toContain('href="/opportunity"');
    expect(articleSource).toContain("BOOKING_CTA_HREF");
    expect(articleSource).not.toContain("<iframe");
    expect(articleSource).not.toMatch(/Bunny|video|iframe/i);
    expect(articleSource).not.toContain("ChatbotLauncher");
  });

  it("renders the approved body, OpenRouter source, CTA links, and FAQ", () => {
    expect(post).toBeDefined();
    const { container, getByRole } = render(
      <DontChaseEveryNewAiModelArticle post={post!} />,
    );
    const text = (container.textContent ?? "").replace(/\s+/g, " ");

    expect(getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(
      getByRole("heading", { level: 2, name: "Quick answers" }),
    ).toBeInTheDocument();
    expect(
      getByRole("heading", {
        level: 2,
        name: "See which AI jobs are worth your time",
      }),
    ).toBeInTheDocument();
    expect(text).toContain(
      "pick an AI model by testing it on your own work, keep it as long as it does that work well, and review your choice on a set schedule.",
    );
    expect(text).toContain(
      "82% of all tokens on its platform went to models less than three months old",
    );
    expect(text).toContain("fourteen different models led coding tokens");
    expect(text).toContain("isn't the whole market.");
    expect(text).toContain(
      "The advice from here on is our view, not a finding from the report.",
    );
    expect(text).toContain("AI Opportunity Maps start at $1,000. Book a call.");

    const reportLinks = [
      ...container.querySelectorAll(`a[href="${reportUrl}"]`),
    ];
    expect(reportLinks.length).toBeGreaterThanOrEqual(2);
    expect(
      reportLinks.some((node) =>
        (node.textContent ?? "").includes("OpenRouter's State of AI 2026 report"),
      ),
    ).toBe(true);
    expect(
      reportLinks.some((node) => node.textContent === "State of AI 2026"),
    ).toBe(true);
    for (const link of reportLinks) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    expect(
      container.querySelector('a[href="/blog/office-procedures-ai-instructions"]'),
    ).toHaveTextContent(
      "turning office procedures into instructions an AI assistant can follow",
    );
    expect(
      container.querySelector('a[href="/blog/ai-phone-agent-changed-overnight"]'),
    ).toHaveTextContent("why your AI phone agent may change overnight");
    expect(
      container.querySelector(
        'a[href="/blog/questions-before-hiring-ai-developer"]',
      ),
    ).toHaveTextContent("five questions to ask before hiring an AI developer");

    const opportunity = [...container.querySelectorAll('a[href="/opportunity"]')];
    expect(opportunity.some((node) => node.textContent === "AI Opportunity Maps")).toBe(
      true,
    );
    const calendar = container.querySelector(`a[href="${BOOKING_CTA_HREF}"]`);
    expect(calendar).toHaveTextContent("Book a call");
    expect(container.querySelector("a.btn-solid")).toHaveAttribute(
      "href",
      "/opportunity",
    );

    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("video")).toBeNull();
    expect(text).not.toContain("DRAFT");
    expect(text).not.toMatch(/reviewer notes|Mary-2|DO NOT PUBLISH/);
    for (const item of dontChaseEveryNewAiModelFaqs) {
      expect(text).toContain(item.question);
      expect(text).toContain(item.answer);
    }
  });
});
