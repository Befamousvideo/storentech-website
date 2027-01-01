import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BlogIndexPage from "@/app/blog/page";
import BlogPostPage, { generateMetadata } from "@/app/blog/[slug]/page";
import sitemap from "@/app/sitemap";
import {
  AiGot84PercentCheaperIn2026Article,
  BUNNY_STREAM_EMBED_SRC,
} from "@/components/blog/AiGot84PercentCheaperIn2026Article";
import {
  aiGot84PercentCheaperIn2026Faqs,
  blogJsonLdDate,
  blogPosts,
  getPost,
  postPath,
  postUrl,
} from "@/lib/blog";
import { BOOKING_CTA_HREF, site } from "@/lib/site";

const slug = "ai-got-84-percent-cheaper-in-2026";
const post = getPost(slug);
const title = "AI Got 84% Cheaper in 2026: What That Means for Your Business";
const metaTitle = "AI Got 84% Cheaper in 2026: What It Means for Your Business";
const description =
  "OpenRouter's State of AI 2026 report shows the average price of a million AI tokens fell 84% this year. Here is what that means for your business.";
const reportUrl = "https://openrouter.ai/state-of-ai/2026";

const articleSource = readFileSync(
  join(
    process.cwd(),
    "src/components/blog/AiGot84PercentCheaperIn2026Article.tsx",
  ),
  "utf8",
);
const cssSource = readFileSync(
  join(process.cwd(), "src/app/globals.css"),
  "utf8",
);
const llmsSource = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");

describe("AI got 84% cheaper in 2026 blog post", () => {
  it("is registered second with the approved slug, title, meta, date, and three FAQs", () => {
    expect(post?.slug).toBe(slug);
    expect(post?.title).toBe(title);
    expect(post?.metaTitle).toBe(metaTitle);
    expect(post?.metaTitle.length).toBe(59);
    expect(post?.description).toBe(description);
    expect(post?.description.length).toBeLessThanOrEqual(155);
    expect(post?.datePublished).toBe("2026-12-08");
    expect(post?.faqs).toEqual(aiGot84PercentCheaperIn2026Faqs);
    expect(post?.faqs).toHaveLength(3);
    expect(blogPosts[1]?.slug).toBe(slug);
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
    expect(indexHtml).toContain('datetime="2026-12-08"');
    index.unmount();

    expect(llmsSource).toContain(`https://www.storentechai.com/blog/${slug}`);
    expect(llmsSource.indexOf(slug)).toBeLessThan(
      llmsSource.indexOf("ai-agents-took-over-2026-five-everyday-jobs-2027"),
    );

    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${site.url}/blog/${slug}`);
    expect(urls).toContain(postUrl(slug));
    const entry = sitemap().find((item) => item.url.endsWith(`/blog/${slug}`));
    expect(entry?.lastModified).toEqual(new Date("2026-12-08"));
  });

  it("sets canonical, title, and description with the site fallback Open Graph image", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug }),
    });
    expect(metadata.title).toEqual({ absolute: post?.metaTitle });
    expect(metadata.description).toBe(description);
    expect(metadata.alternates).toEqual({ canonical: `/blog/${slug}` });
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      title: post?.metaTitle,
      description,
      url: `/blog/${slug}`,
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
      datePublished: blogJsonLdDate("2026-12-08"),
      dateModified: blogJsonLdDate("2026-12-08"),
      url: postUrl(slug),
    });
    const mainEntity = faq?.mainEntity as Array<{
      name: string;
      acceptedAnswer: { text: string };
    }>;
    expect(mainEntity).toHaveLength(3);
    expect(mainEntity.map((item) => item.name)).toEqual(
      aiGot84PercentCheaperIn2026Faqs.map((item) => item.question),
    );
    expect(mainEntity.map((item) => item.acceptedAnswer.text)).toEqual(
      aiGot84PercentCheaperIn2026Faqs.map((item) => item.answer),
    );
  });

  it("keeps draft notes and reviewer comments out of the published article", () => {
    expect(articleSource).not.toContain("DRAFT");
    expect(articleSource).not.toMatch(/reviewer notes|Mary-2|DO NOT PUBLISH/);
    expect(articleSource).not.toContain("<!--");
    expect(articleSource).toContain(reportUrl);
    expect(articleSource).toContain('href="/opportunity"');
    expect(articleSource).toContain("BOOKING_CTA_HREF");
  });

  it("renders the approved body, OpenRouter source, CTA links, and FAQ", () => {
    expect(post).toBeDefined();
    const { container, getByRole } = render(
      <AiGot84PercentCheaperIn2026Article post={post!} />,
    );
    const html = container.innerHTML;
    const text = (container.textContent ?? "").replace(/\s+/g, " ");

    expect(getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(getByRole("heading", { level: 2, name: "Video" })).toBeInTheDocument();
    expect(
      getByRole("heading", { level: 2, name: "Quick answers" }),
    ).toBeInTheDocument();
    expect(text).toContain(
      "If you looked at an AI idea for your business in January and decided it cost too much, look again.",
    );
    expect(text).toContain(
      "a million paid tokens cost users an average of $0.88 in the first full week of January 2026. By the week of November 23, the same million tokens cost $0.14, a drop of 84%",
    );
    expect(text).toContain("OpenRouter isn't the whole market.");
    expect(text).toContain("a textbook case of the Jevons paradox");
    expect(text).toContain("Find the jobs worth automating");

    const source = container.querySelector(`a[href="${reportUrl}"]`);
    expect(source).toHaveAttribute("target", "_blank");
    expect(source).toHaveAttribute("rel", "noopener noreferrer");
    expect(source).toHaveTextContent(reportUrl);

    const opportunity = [...container.querySelectorAll('a[href="/opportunity"]')];
    expect(opportunity.some((node) => node.textContent === "AI Opportunity Maps")).toBe(
      true,
    );
    expect(
      opportunity.some((node) => node.textContent === "Start your AI Opportunity Map"),
    ).toBe(true);

    const calendar = container.querySelector(`a[href="${BOOKING_CTA_HREF}"]`);
    expect(calendar).toHaveTextContent("Book a call");
    expect(calendar).toHaveAttribute("target", "_blank");

    const cta = container.querySelector("a.btn-solid");
    expect(cta).toHaveAttribute("href", "/opportunity");

    expect(html).not.toContain("DRAFT");
    expect(html).not.toMatch(/reviewer notes|Mary-2|DO NOT PUBLISH/);
    for (const item of aiGot84PercentCheaperIn2026Faqs) {
      expect(text).toContain(item.question);
      expect(text).toContain(item.answer);
    }
  });

  it("embeds a lazy 16:9 Bunny Stream player after the intro, without autoplay", () => {
    expect(post).toBeDefined();
    const { container, getByTitle } = render(
      <AiGot84PercentCheaperIn2026Article post={post!} />,
    );
    const lead = container.querySelector(".blog-lead");
    const video = container.querySelector(".blog-video-section");
    const nextHeading = container.querySelector("h2#video-heading")
      ?.parentElement?.nextElementSibling;
    expect(lead?.nextElementSibling).toBe(video);
    expect(nextHeading?.tagName).toBe("H2");
    expect(nextHeading?.textContent).toBe("Where the 84% comes from");

    const iframe = getByTitle(
      "Video: AI got 84% cheaper in 2026, and what that means for your business",
    );
    expect(iframe.tagName).toBe("IFRAME");
    expect(iframe).toHaveAttribute("src", BUNNY_STREAM_EMBED_SRC);
    expect(iframe.getAttribute("src")).toContain("autoplay=false");
    expect(iframe.getAttribute("src")).not.toMatch(/autoplay=true/i);
    expect(iframe).toHaveAttribute(
      "allow",
      "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture",
    );
    expect(iframe).toHaveAttribute("allowfullscreen");
    expect(iframe).toHaveAttribute("loading", "lazy");
    expect(iframe).toHaveAttribute("referrerpolicy", "no-referrer");
    expect(iframe).toHaveAttribute("playsinline");

    expect(cssSource).toMatch(/\.blog-video-embed\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/);
  });
});
