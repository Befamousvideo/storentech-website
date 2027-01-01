import { describe, expect, it } from "vitest";
import { blogJsonLdDate, blogPosts, getPost } from "@/lib/blog";
import sitemap from "@/app/sitemap";

describe("live blog post dates", () => {
  it("uses the approved datePublished values and lists newest first", () => {
    expect(
      blogPosts.map((post) => ({
        slug: post.slug,
        datePublished: post.datePublished,
      })),
    ).toEqual([
      {
        slug: "dont-chase-every-new-ai-model",
        datePublished: "2026-12-31",
      },
      {
        slug: "ai-got-84-percent-cheaper-in-2026",
        datePublished: "2026-12-08",
      },
      {
        slug: "ai-agents-took-over-2026-five-everyday-jobs-2027",
        datePublished: "2026-12-08",
      },
      {
        slug: "use-more-ai-pay-the-same-or-less",
        datePublished: "2026-12-08",
      },
      {
        slug: "what-ai-really-costs-per-task",
        datePublished: "2026-12-02",
      },
      {
        slug: "ai-outbound-callbacks-what-to-settle-first",
        datePublished: "2026-11-29",
      },
      {
        slug: "comparing-ai-consultants-what-you-are-buying",
        datePublished: "2026-11-24",
      },
      {
        slug: "law-firm-case-status-updates",
        datePublished: "2026-11-20",
      },
      {
        slug: "weekly-report-download-rebuild",
        datePublished: "2026-11-18",
      },
      {
        slug: "law-firm-ai-data-storage-check",
        datePublished: "2026-11-16",
      },
      {
        slug: "office-procedures-ai-instructions",
        datePublished: "2026-11-13",
      },
      {
        slug: "california-law-firm-ai-receptionist",
        datePublished: "2026-11-11",
      },
      {
        slug: "law-firm-missed-calls",
        datePublished: "2026-11-09",
      },
      {
        slug: "questions-before-hiring-ai-developer",
        datePublished: "2026-11-02",
      },
      {
        slug: "ai-phone-agent-changed-overnight",
        datePublished: "2026-11-02",
      },
      {
        slug: "after-hours-calls-contractors",
        datePublished: "2026-11-02",
      },
      {
        slug: "pick-first-ai-project",
        datePublished: "2026-10-30",
      },
      {
        slug: "hugging-face-github-explained",
        datePublished: "2026-10-28",
      },
      {
        slug: "ai-sorts-leads-service-requests",
        datePublished: "2026-10-26",
      },
      {
        slug: "monthly-automation-check-up",
        datePublished: "2026-10-23",
      },
      {
        slug: "ai-voice-agent-small-business",
        datePublished: "2026-10-21",
      },
      {
        slug: "what-should-your-business-ai-be-allowed-to-do",
        datePublished: "2026-10-17",
      },
      {
        slug: "ai-pull-reports-from-vendor-portals",
        datePublished: "2026-10-17",
      },
      {
        slug: "ai-model-retirement-nov-30-business-checklist",
        datePublished: "2026-10-15",
      },
      { slug: "when-ai-agents-dont-stop", datePublished: "2026-10-12" },
      { slug: "ai-tool-cleanup-checklist", datePublished: "2026-10-12" },
      { slug: "ai-agent-cost-controls", datePublished: "2026-10-05" },
      {
        slug: "nvidia-ai-agent-safety-explained",
        datePublished: "2026-09-29",
      },
      { slug: "zapier-webhooks-ai-agents", datePublished: "2026-09-28" },
      { slug: "mastermind-hybrid-ai", datePublished: "2026-09-25" },
      { slug: "ai-security-for-ai-employees", datePublished: "2026-09-23" },
      {
        slug: "what-is-an-automation-roi-analysis",
        datePublished: "2026-09-21",
      },
    ]);

    const dates = blogPosts.map((post) => post.datePublished);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(getPost("ai-agent-cost-controls")).toBeDefined();
    expect(getPost("nvidia-ai-agent-safety-explained")).toBeDefined();
  });

  it("formats JSON-LD dates as 08:00 America/Los_Angeles with PST/PDT offsets", () => {
    expect(blogJsonLdDate("2026-10-21")).toBe("2026-10-21T08:00:00-07:00");
    expect(blogJsonLdDate("2026-11-02")).toBe("2026-11-02T08:00:00-08:00");
    expect(blogJsonLdDate("2026-09-21")).toBe("2026-09-21T08:00:00-07:00");
    expect(blogJsonLdDate("2026-11-13")).toBe("2026-11-13T08:00:00-08:00");
    expect(blogJsonLdDate("2026-11-16")).toBe("2026-11-16T08:00:00-08:00");
    expect(blogJsonLdDate("2026-11-18")).toBe("2026-11-18T08:00:00-08:00");
    expect(blogJsonLdDate("2026-11-20")).toBe("2026-11-20T08:00:00-08:00");
    expect(blogJsonLdDate("2026-11-24")).toBe("2026-11-24T08:00:00-08:00");
    expect(blogJsonLdDate("2026-11-29")).toBe("2026-11-29T08:00:00-08:00");
    expect(blogJsonLdDate("2026-12-02")).toBe("2026-12-02T08:00:00-08:00");
    expect(blogJsonLdDate("2026-12-08")).toBe("2026-12-08T08:00:00-08:00");
    expect(blogJsonLdDate("2026-11-02T08:00:00-08:00")).toBe(
      "2026-11-02T08:00:00-08:00",
    );

    for (const post of blogPosts) {
      const formatted = blogJsonLdDate(post.datePublished);
      expect(formatted.startsWith(`${post.datePublished}T08:00:00`)).toBe(true);
      expect(formatted).toMatch(/T08:00:00[+-]\d{2}:\d{2}$/);
    }
  });

  it("feeds Article dates and sitemap lastModified from datePublished", () => {
    const posts = sitemap().filter((entry) =>
      entry.url.includes("/blog/"),
    );
    expect(posts).toHaveLength(blogPosts.length);

    for (const post of blogPosts) {
      const entry = posts.find((item) => item.url.endsWith(`/blog/${post.slug}`));
      expect(entry, post.slug).toBeTruthy();
      expect(entry?.lastModified).toEqual(new Date(post.datePublished));
    }
  });
});
