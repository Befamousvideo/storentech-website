import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BlogIndexPage from "@/app/blog/page";
import BlogPostPage, { generateMetadata } from "@/app/blog/[slug]/page";
import sitemap from "@/app/sitemap";
import { UseMoreAiPayTheSameOrLessArticle } from "@/components/blog/UseMoreAiPayTheSameOrLessArticle";
import {
  blogJsonLdDate,
  blogPosts,
  getPost,
  postPath,
  postUrl,
  useMoreAiPayTheSameOrLessFaqs,
} from "@/lib/blog";
import { BOOKING_CTA_HREF } from "@/lib/site";

const slug = "use-more-ai-pay-the-same-or-less";
const post = getPost(slug);
const title = "Use More AI, Pay the Same (or Less)";
const metaTitle = "Use More AI, Pay the Same or Less: What 2026 Data Shows";
const description =
  "In OpenRouter's 2026 report, 57% of enterprise accounts used more AI in November than June, and 31% of those spent the same or less.";
const reportUrl = "https://openrouter.ai/state-of-ai/2026";

const articleSource = readFileSync(
  join(process.cwd(), "src/components/blog/UseMoreAiPayTheSameOrLessArticle.tsx"),
  "utf8",
);
const llmsSource = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");

describe("Use more AI, pay the same or less blog post", () => {
  it("is registered fourth with the approved slug, title, meta, date, and three FAQs", () => {
    expect(post?.slug).toBe(slug);
    expect(post?.title).toBe(title);
    expect(post?.metaTitle).toBe(metaTitle);
    expect(post?.metaTitle.length).toBe(55);
    expect(post?.description).toBe(description);
    expect(post?.description.length).toBeLessThanOrEqual(155);
    expect(post?.datePublished).toBe("2026-12-08");
    expect(post?.faqs).toEqual(useMoreAiPayTheSameOrLessFaqs);
    expect(post?.faqs).toHaveLength(3);
    expect(blogPosts[3]?.slug).toBe(slug);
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
    index.unmount();

    expect(llmsSource).toContain(`https://www.storentechai.com/blog/${slug}`);
    expect(llmsSource.indexOf(slug)).toBeLessThan(
      llmsSource.indexOf("what-ai-really-costs-per-task"),
    );

    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(postUrl(slug));
    const entry = sitemap().find((item) => item.url.endsWith(`/blog/${slug}`));
    expect(entry?.lastModified).toEqual(new Date("2026-12-08"));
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
      datePublished: blogJsonLdDate("2026-12-08"),
      url: postUrl(slug),
    });
    const mainEntity = faq?.mainEntity as Array<{ name: string }>;
    expect(mainEntity.map((item) => item.name)).toEqual(
      useMoreAiPayTheSameOrLessFaqs.map((item) => item.question),
    );
  });

  it("keeps draft notes and reviewer comments out of the published article", () => {
    expect(articleSource).not.toContain("DRAFT");
    expect(articleSource).not.toMatch(/reviewer notes|Mary-2|DO NOT PUBLISH/);
    expect(articleSource).toContain(reportUrl);
    expect(articleSource).toContain('href="/opportunity"');
    expect(articleSource).toContain("BOOKING_CTA_HREF");
  });

  it("renders the approved body, OpenRouter source, CTA links, and FAQ", () => {
    expect(post).toBeDefined();
    const { container, getByRole } = render(
      <UseMoreAiPayTheSameOrLessArticle post={post!} />,
    );
    const text = (container.textContent ?? "").replace(/\s+/g, " ");

    expect(getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(
      getByRole("heading", { level: 2, name: "Quick answers" }),
    ).toBeInTheDocument();
    expect(text).toContain(
      "57% of tracked enterprise accounts \"sent more tokens per day in November than they did in June. Yet 31% of those growing accounts spent the same or less to do it.\"",
    );
    expect(text).toContain("2,734 enterprise accounts");
    expect(text).toContain("Four habits to copy");
    expect(text).toContain("See where your AI spend could work harder");

    const source = container.querySelector(`a[href="${reportUrl}"]`);
    expect(source).toHaveAttribute("target", "_blank");
    expect(source).toHaveTextContent(reportUrl);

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

    expect(text).not.toContain("DRAFT");
    expect(text).not.toMatch(/reviewer notes|Mary-2|DO NOT PUBLISH/);
    for (const item of useMoreAiPayTheSameOrLessFaqs) {
      expect(text).toContain(item.question);
      expect(text).toContain(item.answer);
    }
  });
});
