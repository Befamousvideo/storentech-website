import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AboutPage from "@/app/about/page";
import BlogIndexPage from "@/app/blog/page";
import ContactPage from "@/app/contact/page";
import HowItWorksPage from "@/app/how-it-works/page";
import OpportunityPage from "@/app/opportunity/page";
import HomePage from "@/app/page";
import PrivacyPage from "@/app/privacy/page";
import ServicesPage from "@/app/services/page";
import PrivacyChoicesPage from "@/app/privacy-choices/page";
import sitemap from "@/app/sitemap";
import TermsPage from "@/app/terms/page";
import WorkPage from "@/app/work/page";
import { blogArticleElement } from "@/components/blog/BlogArticle";
import { ContractorsLanding } from "@/components/ContractorsLanding";
import { LawLanding } from "@/components/law/LawLanding";
import { RestaurantsLanding } from "@/components/restaurants/RestaurantsLanding";
import { blogPosts, postPath } from "@/lib/blog";
import {
  dropMatchingHeading,
  htmlToMarkdown,
  shiftMarkdownHeadings,
} from "@/lib/html-to-text";
import {
  FREE_AI_MAP_BULLETS,
  FREE_AI_MAP_CAPTURE_LINE,
  FREE_AI_MAP_HEADLINE,
  FREE_AI_MAP_PAGE_STEPS,
  FREE_AI_MAP_PATH,
  FREE_AI_MAP_PRIVACY_LINE,
  FREE_AI_MAP_PROMPT,
  FREE_AI_MAP_SUBHEAD,
} from "@/lib/free-ai-map";
import { LAW_CANONICAL_PATH, LAW_COPY } from "@/lib/law-landing";
import {
  RESTAURANTS_CANONICAL_PATH,
  RESTAURANTS_COPY,
} from "@/lib/restaurants-copy";
import { site } from "@/lib/site";

export const LLMS_FULL_PATH = "/llms-full.txt" as const;
export const LLMS_FULL_CONTENT_TYPE = "text/plain; charset=utf-8" as const;
export const LLMS_TXT_RELATIVE_PATH = "public/llms.txt" as const;

const PRIVATE_PATH_PREFIXES = [
  "/ceo",
  "/cfo",
  "/ops",
  "/pay",
  "/redo",
  "/api",
  "/for",
] as const;

type PageEntry = {
  path: string;
  title: string;
  body: string;
};

function origin() {
  return site.url.replace(/\/$/, "");
}

function absoluteUrl(path: string) {
  if (path === "/" || path === "") return `${origin()}/`;
  return `${origin()}${path.startsWith("/") ? path : `/${path}`}`;
}

function pathnameOf(url: string) {
  const parsed = new URL(url);
  if (parsed.pathname === "/") return "/";
  return parsed.pathname.replace(/\/$/, "");
}

function isPrivatePath(pathname: string) {
  return PRIVATE_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isIndexablePath(pathname: string) {
  if (isPrivatePath(pathname)) return false;
  if (/^\/contractors\/.+/.test(pathname)) return false;
  if (/^\/law\/.+/.test(pathname)) return false;
  return true;
}

export function indexableSitemapPaths() {
  return sitemap()
    .map((entry) => pathnameOf(entry.url))
    .filter(isIndexablePath);
}

export function llmsTxtSource() {
  return readFileSync(join(process.cwd(), LLMS_TXT_RELATIVE_PATH), "utf8");
}

export function llmsTxtHeader(source = llmsTxtSource()) {
  const h1 = source.match(/^# .+$/m)?.[0] ?? `# ${site.name}`;
  const summary =
    source.match(/^> .+$/m)?.[0] ??
    `> ${site.brandLine}`;
  return { h1, summary };
}

function renderCopy(node: ReactNode) {
  return htmlToMarkdown(renderToStaticMarkup(<>{node}</>), origin());
}

function pageBody(title: string, node: ReactNode) {
  return dropMatchingHeading(shiftMarkdownHeadings(renderCopy(node), 2), title);
}

function pageSection(title: string, path: string, body: string) {
  const url = absoluteUrl(path);
  return `### [${title}](${url})\n\n${url}\n\n${body.trim()}`;
}

function freeAiMapBody() {
  const bullets = FREE_AI_MAP_BULLETS.map((item) => `- ${item}`).join("\n");
  const steps = FREE_AI_MAP_PAGE_STEPS.map(
    (item, index) => `${index + 1}. ${item}`,
  ).join("\n");
  return [
    FREE_AI_MAP_SUBHEAD,
    "",
    bullets,
    "",
    "#### How to use it",
    "",
    steps,
    "",
    FREE_AI_MAP_CAPTURE_LINE,
    "",
    FREE_AI_MAP_PRIVACY_LINE,
    "",
    "#### Prompt",
    "",
    FREE_AI_MAP_PROMPT,
  ].join("\n");
}

function pageEntries(): PageEntry[] {
  const byPath: Record<string, PageEntry> = {
    "/": {
      path: "/",
      title: "Home",
      body: pageBody("Home", <HomePage />),
    },
    "/opportunity": {
      path: "/opportunity",
      title: "AI Opportunity Map",
      body: pageBody("AI Opportunity Map", <OpportunityPage />),
    },
    "/services": {
      path: "/services",
      title: "Services",
      body: pageBody("Services", <ServicesPage />),
    },
    [FREE_AI_MAP_PATH]: {
      path: FREE_AI_MAP_PATH,
      title: FREE_AI_MAP_HEADLINE,
      body: freeAiMapBody(),
    },
    "/contractors": {
      path: "/contractors",
      title: "Contractors",
      body: pageBody("Contractors", <ContractorsLanding />),
    },
    "/work": {
      path: "/work",
      title: "Work",
      body: pageBody("Work", <WorkPage />),
    },
    "/how-it-works": {
      path: "/how-it-works",
      title: "How it works",
      body: pageBody("How it works", <HowItWorksPage />),
    },
    "/about": {
      path: "/about",
      title: "About",
      body: pageBody("About", <AboutPage />),
    },
    "/contact": {
      path: "/contact",
      title: "Contact",
      body: pageBody("Contact", <ContactPage />),
    },
    "/blog": {
      path: "/blog",
      title: "Blog",
      body: pageBody("Blog", <BlogIndexPage />),
    },
    "/privacy": {
      path: "/privacy",
      title: "Privacy Policy",
      body: pageBody("Privacy Policy", <PrivacyPage />),
    },
    "/privacy-choices": {
      path: "/privacy-choices",
      title: "Your Privacy Choices",
      body: pageBody("Your Privacy Choices", <PrivacyChoicesPage />),
    },
    "/terms": {
      path: "/terms",
      title: "Terms of Service",
      body: pageBody("Terms of Service", <TermsPage />),
    },
    [LAW_CANONICAL_PATH]: {
      path: LAW_CANONICAL_PATH,
      title: LAW_COPY.hero.h1,
      body: pageBody(LAW_COPY.hero.h1, <LawLanding />),
    },
    [RESTAURANTS_CANONICAL_PATH]: {
      path: RESTAURANTS_CANONICAL_PATH,
      title: RESTAURANTS_COPY.hero.h1,
      body: pageBody(RESTAURANTS_COPY.hero.h1, <RestaurantsLanding />),
    },
  };

  return indexableSitemapPaths()
    .filter((path) => path === "/" || !path.startsWith("/blog/"))
    .map((path) => {
      const entry = byPath[path];
      if (!entry) {
        throw new Error(`No llms-full copy registered for indexable path ${path}`);
      }
      return entry;
    });
}

function blogSections() {
  return blogPosts.map((post) => {
    const article = blogArticleElement(post);
    if (!article) {
      throw new Error(`No blog article registered for slug ${post.slug}`);
    }
    const path = postPath(post.slug);
    const body = [
      post.description,
      "",
      `Published: ${post.datePublished}`,
      "",
      dropMatchingHeading(shiftMarkdownHeadings(renderCopy(article), 2), post.title),
    ].join("\n");
    return pageSection(post.title, path, body);
  });
}

export function buildLlmsFullTxt() {
  const { h1, summary } = llmsTxtHeader();
  const pages = pageEntries()
    .map((page) => pageSection(page.title, page.path, page.body))
    .join("\n\n");
  const posts = blogSections().join("\n\n");

  return `${h1}\n\n${summary}\n\n## Pages\n\n${pages}\n\n## Blog\n\n${posts}\n`;
}

export function llmsFullUrl() {
  return absoluteUrl(LLMS_FULL_PATH);
}
