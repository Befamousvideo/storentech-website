import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import sitemap from "@/app/sitemap";
import { blogPosts, postPath } from "@/lib/blog";
import { contractorsPage } from "@/lib/contractors-page";
import {
  FREE_AI_MAP_HEADLINE,
  FREE_AI_MAP_PATH,
  FREE_AI_MAP_PROMPT,
} from "@/lib/free-ai-map";
import {
  htmlToMarkdown,
  shiftMarkdownHeadings,
} from "@/lib/html-to-text";
import { leftoverPrices } from "@/lib/leftover-free";
import {
  buildLlmsFullTxt,
  indexableSitemapPaths,
  LLMS_FULL_CONTENT_TYPE,
  LLMS_FULL_PATH,
  llmsFullUrl,
  llmsTxtHeader,
} from "@/lib/llms-full";
import { site } from "@/lib/site";

const ORIGIN = "https://www.storentechai.com";
const PRIVATE_PATHS = ["/ceo", "/cfo", "/ops", "/pay", "/redo", "/api", "/for"];

describe("htmlToMarkdown", () => {
  it("keeps headings, lists, and absolute links", () => {
    const markdown = htmlToMarkdown(
      `<h1>Title</h1><p>Hello <a href="/about">About</a></p><ul><li>One</li></ul><script>alert(1)</script>`,
      ORIGIN,
    );
    expect(markdown).toContain("# Title");
    expect(markdown).toContain(`[About](${ORIGIN}/about)`);
    expect(markdown).toContain("- One");
    expect(markdown).not.toContain("alert");
    expect(shiftMarkdownHeadings("# Title", 2)).toBe("### Title");
  });

  it("inserts a space when React drops newline-indent between interpolations", () => {
    expect(
      htmlToMarkdown(`<p>kept for 12 months<!-- -->after your request</p>`, ORIGIN),
    ).toContain("12 months after");
    expect(
      htmlToMarkdown(`<p>kept for 12 months<!-- -->after your request</p>`, ORIGIN),
    ).not.toContain("12 monthsafter");
  });
});

describe("llms-full.txt", () => {
  const text = buildLlmsFullTxt();
  const header = llmsTxtHeader();

  it("follows the llms.txt convention and trails a newline", () => {
    expect(text.endsWith("\n")).toBe(true);
    expect(text.startsWith(`${header.h1}\n`)).toBe(true);
    expect(text).toContain(header.summary);
    expect(text).toContain("## Pages");
    expect(text).toContain("## Blog");
    expect(text.indexOf("## Pages")).toBeLessThan(text.indexOf("## Blog"));
    expect(llmsFullUrl()).toBe(`${ORIGIN}${LLMS_FULL_PATH}`);
  });

  it("covers every public sitemap page and live blog post", () => {
    const paths = indexableSitemapPaths();
    expect(paths).toEqual(
      sitemap().map((entry) => {
        const pathname = new URL(entry.url).pathname;
        return pathname === "/" ? "/" : pathname.replace(/\/$/, "");
      }),
    );
    expect(paths).toContain("/");
    expect(paths).toContain("/opportunity");
    expect(paths).toContain("/services");
    expect(paths).toContain("/work");
    expect(paths).toContain("/how-it-works");
    expect(paths).toContain("/about");
    expect(paths).toContain("/contact");
    expect(paths).toContain("/blog");
    expect(paths).toContain("/contractors");
    expect(paths).toContain("/restaurants");
    expect(paths).toContain(FREE_AI_MAP_PATH);
    expect(paths).toContain("/privacy");
    expect(paths).toContain("/terms");
    expect(paths).toContain("/law");

    for (const path of paths) {
      if (path.startsWith("/blog/") && path !== "/blog") continue;
      expect(text).toContain(`${ORIGIN}${path === "/" ? "/" : path}`);
    }

    expect(text).toContain(`### [Home](${ORIGIN}/)`);
    expect(text).toContain(`### [AI Opportunity Map](${ORIGIN}/opportunity)`);
    expect(text).toContain(`### [Services](${ORIGIN}/services)`);
    expect(text).toContain(`### [${FREE_AI_MAP_HEADLINE}](${ORIGIN}${FREE_AI_MAP_PATH})`);

    for (const post of blogPosts) {
      expect(text).toContain(`### [${post.title}](${ORIGIN}${postPath(post.slug)})`);
      expect(text).toContain(post.description);
      expect(text).toContain(`Published: ${post.datePublished}`);
      expect(text).toContain(post.faqs[0]?.question ?? post.title);
    }
  });

  it("includes services, offers, FAQ, and contact copy from live sources", () => {
    expect(text).toContain(site.offer.primary);
    expect(text).toContain(site.offer.later);
    expect(text).toContain(site.offer.capacity);
    expect(text).toContain(site.offer.services);
    expect(text).toContain(site.prices.analysisTypical);
    expect(text).toContain(contractorsPage.faqs[0].question);
    expect(text).toContain(FREE_AI_MAP_PROMPT.slice(0, 80));
    expect(text).toContain(site.location.full);
    expect(text).toContain("Talk to Sarah");
    expect(text).toContain("Tell us what is broken.");
  });

  it("keeps private, preview, and noindex paths out of the file", () => {
    for (const path of PRIVATE_PATHS) {
      expect(text).not.toContain(`${ORIGIN}${path}`);
    }
    expect(text).not.toContain(`${ORIGIN}/for/`);
    expect(text).toContain(`${ORIGIN}/law`);
    expect(text).not.toContain(`${ORIGIN}/law/`);
    expect(text).not.toContain(`${ORIGIN}/contractors/`);
    expect(text).not.toContain(`${ORIGIN}/ai-opportunity-map`);
    expect(text).not.toContain(`${ORIGIN}/free-ai-map`);
    expect(text).toContain(`${ORIGIN}${FREE_AI_MAP_PATH}`);
    expect(text).not.toContain(`${ORIGIN}/roia`);
    expect(text).not.toContain(`${ORIGIN}/map`);
    expect(text).not.toContain("https://storentech.com");
    expect(text).not.toMatch(/\bfree\b/i);
    expect(text).not.toContain(
      "AI Opportunity Maps start at $1,000.AI Opportunity Maps start at $1,000.",
    );
    expect(text).toContain("12 months after");
    expect(text).not.toContain("12 monthsafter");
    const leftover = leftoverPrices(text).join("");
    expect(leftover).toBe("");
    expect(leftoverPrices(text)).toEqual([]);
    expect(leftover).not.toMatch(/from \$\s?[\d,]+/i);
    expect(leftover).not.toMatch(/\$\s?2,?000|\$\s?3,?000/);
  });

  it("is written to public/llms-full.txt and served as UTF-8 plain text", async () => {
    const committed = readFileSync(
      join(process.cwd(), "public/llms-full.txt"),
      "utf8",
    );
    expect(committed).toBe(text);
    expect(committed.length).toBeGreaterThan(20_000);

    const headers = (await nextConfig.headers?.()) ?? [];
    expect(
      headers.find((rule) => rule.source === LLMS_FULL_PATH)?.headers,
    ).toEqual([{ key: "Content-Type", value: LLMS_FULL_CONTENT_TYPE }]);
  });
});
