import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import ForSlugPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/for/[slug]/page";
import { leftoverFree } from "@/lib/leftover-free";
import {
  DEMO_BOOK_CALL_HREF,
  DEMO_BOOK_CALL_LABEL,
  DEMO_INTERVIEW_HREF,
  DEMO_MAX_DURATION_SECONDS,
  DEMO_RECEPTIONIST_NAME,
} from "@/lib/demo/prospects";
import {
  DEMO_CALLBACK_LABEL,
  DEMO_FORM_LABEL,
  DEMO_INTERVIEW_LABEL,
  DEMO_OFFER_PLACEHOLDER,
  DEMO_SERVICE_CHATBOT,
  DEMO_SERVICE_OPPORTUNITY_MAP,
  DEMO_SERVICE_VOICE_AGENT,
  DEMO_SLOT4_MISSED_CALL_LABEL,
  DEMO_START_LABEL,
  DEMO_UNAVAILABLE_LABEL,
  demoEndedHeading,
  demoExplanation,
  demoHeadline,
} from "@/lib/demo/copy";
import { offer } from "@/lib/site";

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>(
    "next/navigation",
  );
  return {
    ...actual,
    notFound: vi.fn(() => {
      throw new Error("NEXT_NOT_FOUND");
    }),
    usePathname: vi.fn(() => "/for/connected-heating"),
  };
});

vi.mock("next/server", () => ({
  connection: async () => undefined,
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

function pageHtml(container: HTMLElement) {
  return `${document.head.innerHTML}${container.innerHTML}`;
}

describe("postcard demo /for/connected-heating", () => {
  it("registers the connected-heating slug next to preview pages", () => {
    expect(generateStaticParams()).toContainEqual({ slug: "connected-heating" });
    expect(generateStaticParams()).toContainEqual({ slug: "kei-concepts" });
  });

  it("renders the live demo template with noindex, Book a call, and fail-closed widget", async () => {
    const ui = await ForSlugPage({
      params: Promise.resolve({ slug: "connected-heating" }),
    });
    const { container } = render(ui);
    const html = pageHtml(container);
    const text = container.textContent ?? "";

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      demoHeadline("Connected Heating"),
    );
    expect(text).toContain(demoExplanation("Connected Heating"));
    expect(text).toContain(DEMO_RECEPTIONIST_NAME);
    expect(screen.getByText(DEMO_UNAVAILABLE_LABEL)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: DEMO_START_LABEL })).toBeNull();
    const cta = screen.getByRole("link", { name: DEMO_BOOK_CALL_LABEL });
    expect(cta).toHaveAttribute("href", DEMO_BOOK_CALL_HREF);
    expect(screen.queryByRole("link", { name: DEMO_INTERVIEW_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_CALLBACK_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_FORM_LABEL })).toBeNull();
    expect(html).not.toContain(DEMO_INTERVIEW_HREF);
    expect(screen.getByText(DEMO_SERVICE_OPPORTUNITY_MAP)).toBeInTheDocument();
    expect(screen.getByText(DEMO_SERVICE_VOICE_AGENT)).toBeInTheDocument();
    expect(screen.getByText(DEMO_SERVICE_CHATBOT)).toBeInTheDocument();
    expect(text).not.toContain(DEMO_SLOT4_MISSED_CALL_LABEL);
    expect(text).not.toContain(DEMO_OFFER_PLACEHOLDER);
    expect(html).toContain('name="robots"');
    expect(html).toContain("noindex, nofollow");
    expect(html).not.toContain("tel:");
    expect(html).not.toMatch(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/);
    expect(text).not.toMatch(/\bfree\b/i);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text).not.toContain(";");
    expect(leftoverFree(text)).toBeNull();
    expect(text).toContain(offer.priceLine);
    expect(text.replace(/\bAI\b/g, "")).not.toMatch(/\b[A-Z]{2,}\b/);
    expect(DEMO_MAX_DURATION_SECONDS).toBe(210);
  });

  it("shows Talk with Sarah when DEMO_VAPI keys are set", async () => {
    vi.stubEnv("DEMO_VAPI_PUBLIC_KEY", "pk_demo");
    vi.stubEnv("DEMO_VAPI_ASSISTANT_ID_HVAC", "asst_hvac_demo");
    const ui = await ForSlugPage({
      params: Promise.resolve({ slug: "connected-heating" }),
    });
    render(ui);
    expect(screen.getByRole("button", { name: DEMO_START_LABEL })).toBeInTheDocument();
    expect(screen.getByText("3:30")).toBeInTheDocument();
    expect(screen.queryByText(DEMO_UNAVAILABLE_LABEL)).toBeNull();
  });

  it("sets noindex metadata and skips JSON-LD", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "connected-heating" }),
    });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates).toEqual({ canonical: "/for/connected-heating" });
    expect(JSON.stringify(metadata)).not.toMatch(/application\/ld\+json/i);
  });

  it("shows the ended page when DEMO_PAGES_DISABLED is true", async () => {
    vi.stubEnv("DEMO_PAGES_DISABLED", "true");
    const ui = await ForSlugPage({
      params: Promise.resolve({ slug: "connected-heating" }),
    });
    render(ui);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      demoEndedHeading(),
    );
    expect(screen.getByRole("link", { name: DEMO_BOOK_CALL_LABEL })).toHaveAttribute(
      "href",
      DEMO_BOOK_CALL_HREF,
    );
  });

  it("404s unknown slugs and keeps demo pages out of the sitemap", async () => {
    await expect(
      ForSlugPage({ params: Promise.resolve({ slug: "not-a-company" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((url) => url.includes("/for/connected-heating"))).toBe(false);
    expect(urls.some((url) => url.includes("/for/"))).toBe(false);
  });

  it("documents a one-line takedown in the README", () => {
    const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
    expect(readme).toMatch(/active:\s*false/);
    expect(readme).toContain("DEMO_PAGES_DISABLED");
    expect(readme).toContain("DEMO_VAPI_PUBLIC_KEY");
    expect(readme).toContain("DEMO_VAPI_ASSISTANT_ID_HVAC");
    expect(readme).toContain("HUBSPOT_DEMO_TOKEN");
    expect(readme).toContain("Allowed Origins");
    expect(readme).toContain('slot4:');
    expect(readme).toContain("missed-call-textback");
    expect(readme).toContain('cta:');
    expect(readme).toContain("showOffer");
    expect(readme).toContain("[OFFER TERMS PENDING APPROVAL]");
    expect(readme).toContain("Sarah");
  });
});
