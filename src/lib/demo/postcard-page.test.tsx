import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { ROBOTS_DISALLOW_PATHS } from "@/app/robots";
import ForSlugPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/for/[slug]/page";
import { leftoverFree } from "@/lib/leftover-free";
import { UNPUBLISHED_STRINGS } from "@/lib/demo/unpublished";
import {
  DEMO_BOOK_CALL_HREF,
  DEMO_BOOK_CALL_LABEL,
  DEMO_INTERVIEW_HREF,
  DEMO_MAX_DURATION_SECONDS,
  DEMO_RECEPTIONIST_NAME,
  getDemoProspect,
} from "@/lib/demo/prospects";
import {
  DEMO_BANNER,
  DEMO_CALLBACK_LABEL,
  DEMO_CTA_HEADING,
  DEMO_FOOTER,
  DEMO_FORM_LABEL,
  DEMO_HOW_HEADING,
  DEMO_HOW_STEPS,
  DEMO_HOW_TRUST,
  DEMO_INTERVIEW_LABEL,
  DEMO_MESSAGE_VINCENT,
  DEMO_SARAH_LINE,
  DEMO_SERVICE_CHATBOT,
  DEMO_SERVICE_OPPORTUNITY_MAP,
  DEMO_SERVICE_VOICE_AGENT,
  DEMO_SERVICES_INTRO,
  DEMO_SIGNOFF,
  DEMO_SLOT4_MISSED_CALL_LABEL,
  DEMO_START_LABEL,
  DEMO_UNAVAILABLE_LABEL,
  DEMO_VOICE_CAPTION,
  DEMO_VOICE_HEADING,
  demoEndedHeading,
  demoHeadline,
  demoHeroEyebrow,
  demoHeroSubhead,
  demoPageDescription,
  demoPageTitle,
  demoServicesHeading,
  demoVoiceIntro,
  demoVoicePrompt,
} from "@/lib/demo/copy";
import { offer } from "@/lib/site";
import nextConfig from "../../../next.config";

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

function withoutAllowedAcronyms(text: string) {
  return text.replace(/\bAI\b/g, "").replace(/\bHVAC\b/g, "");
}

describe("postcard demo /for/connected-heating", () => {
  const prospect = getDemoProspect("connected-heating")!;

  it("registers the connected-heating slug next to preview pages", () => {
    expect(generateStaticParams()).toContainEqual({ slug: "connected-heating" });
    expect(generateStaticParams()).toContainEqual({ slug: "kei-concepts" });
  });

  it("renders Mary's v2 copy in page order with Book a call and fail-closed widget", async () => {
    const ui = await ForSlugPage({
      params: Promise.resolve({ slug: "connected-heating" }),
    });
    const { container } = render(ui);
    const html = pageHtml(container);
    const text = container.textContent ?? "";

    expect(screen.getByText(demoHeroEyebrow(prospect)).textContent).toBe(
      "Built for your Tustin HVAC team",
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      demoHeadline(prospect),
    );
    expect(demoHeadline(prospect)).toBe(
      "Connected Heating and Air Conditioning, get every HVAC call answered while your crew is on the job.",
    );
    expect(text).toContain(demoHeroSubhead(prospect));
    expect(demoHeroSubhead(prospect)).toBe(
      "You scanned the postcard that landed at your Tustin office. Try the live voice demo below right in your browser to hear how your calls get answered, job details get captured, and appointments land on your calendar.",
    );
    expect(prospect.heroSubhead).toBeUndefined();
    expect(demoHeroSubhead(prospect)).not.toMatch(/residential|commercial/i);

    expect(text).toContain(DEMO_BANNER);
    expect(DEMO_BANNER.startsWith("Demo only.")).toBe(true);
    expect(screen.getByRole("heading", { name: DEMO_VOICE_HEADING })).toBeInTheDocument();
    expect(text).toContain(DEMO_SARAH_LINE);
    expect(DEMO_SARAH_LINE).toBe(
      "Sarah is our friendly AI operator. You could have one too.",
    );
    expect(text).toContain(demoVoiceIntro(prospect));
    expect(text).toContain(demoVoicePrompt(prospect));
    expect(text).toContain(DEMO_VOICE_CAPTION);
    expect(text).toContain(DEMO_RECEPTIONIST_NAME);
    expect(screen.getByText(DEMO_UNAVAILABLE_LABEL)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: DEMO_START_LABEL })).toBeNull();

    expect(screen.getByRole("heading", { name: demoServicesHeading(prospect) }))
      .toBeInTheDocument();
    expect(text).toContain(DEMO_SERVICES_INTRO);
    expect(screen.getByText(DEMO_SERVICE_OPPORTUNITY_MAP)).toBeInTheDocument();
    expect(screen.getByText(DEMO_SERVICE_VOICE_AGENT)).toBeInTheDocument();
    expect(screen.getByText(DEMO_SERVICE_CHATBOT)).toBeInTheDocument();
    expect(screen.getByText(DEMO_SLOT4_MISSED_CALL_LABEL)).toBeInTheDocument();
    expect(text).toContain("You get an AI Opportunity Map showing");
    expect(text).not.toContain("Automation ROI Analysis");
    expect(text).toContain(offer.priceLine);

    expect(screen.getByRole("heading", { name: DEMO_CTA_HEADING })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: DEMO_HOW_HEADING })).toBeInTheDocument();
    expect(text).toContain(DEMO_HOW_TRUST);
    expect(text).toContain(DEMO_HOW_STEPS[0].body);
    expect(text).toContain(DEMO_SIGNOFF);
    expect(text).not.toContain(DEMO_MESSAGE_VINCENT);
    expect(text).not.toContain(DEMO_FOOTER);

    const ctas = screen.getAllByRole("link", { name: DEMO_BOOK_CALL_LABEL });
    expect(ctas).toHaveLength(3);
    for (const cta of ctas) {
      expect(cta).toHaveAttribute("href", DEMO_BOOK_CALL_HREF);
      expect(cta.textContent).toBe("Book a call");
    }
    expect(screen.queryByRole("link", { name: DEMO_INTERVIEW_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_CALLBACK_LABEL })).toBeNull();
    expect(screen.queryByRole("button", { name: DEMO_FORM_LABEL })).toBeNull();
    expect(html).not.toContain(DEMO_INTERVIEW_HREF);
    expect(html).toContain('name="robots"');
    expect(html).toContain("noindex, nofollow");
    expect(DEMO_MAX_DURATION_SECONDS).toBe(210);
  });

  it("scans rendered /for page text for site-rule flags and unpublished strings", async () => {
    const ui = await ForSlugPage({
      params: Promise.resolve({ slug: "connected-heating" }),
    });
    const { container } = render(ui);
    const html = pageHtml(container);
    const text = container.textContent ?? "";

    expect(leftoverFree(text)).toBeNull();
    expect(text).not.toMatch(/\bfree\b/i);
    expect(text).not.toContain(";");
    expect(html).not.toContain("tel:");
    expect(text).not.toMatch(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/);
    expect(text).not.toMatch(/\bconsult\b/i);
    expect(text).not.toMatch(/\b1-hour\b/i);
    expect(text).not.toMatch(/\b1 hour\b/i);
    expect(text).not.toMatch(/\bOpp\b/);
    expect(text).not.toMatch(/\bROIA\b/);
    expect(text).not.toMatch(/\bDGX\b/);
    expect(text).not.toContain("Book a call.");
    expect(text).not.toContain("$2,000");
    expect(text).not.toContain("residential and commercial HVAC");
    expect(
      (text.match(/Connected Heating and Air Conditioning/g) ?? []).length,
    ).toBe(1);
    expect(withoutAllowedAcronyms(text)).not.toMatch(/\b[A-Z]{2,}\b/);
    for (const snippet of UNPUBLISHED_STRINGS) {
      expect(text, snippet).not.toContain(snippet);
      expect(html, snippet).not.toContain(snippet);
    }
  });

  it("shows Talk to Sarah when DEMO_VAPI keys are set", async () => {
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

  it("sets noindex metadata from city and trade, with no business name", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "connected-heating" }),
    });
    const title = "Built for your Tustin HVAC team | StorenTech";
    expect(demoPageTitle(prospect)).toBe(title);
    expect(demoPageTitle(prospect)).not.toContain(prospect.company);
    expect(demoPageDescription(prospect)).toBe(
      "Try a live browser voice demo for your Tustin HVAC business. Hear how your calls get answered, job details get captured, and appointments land on your calendar.",
    );
    expect(metadata.title).toEqual({ absolute: title });
    expect(metadata.openGraph).toMatchObject({ title });
    expect(metadata.twitter).toMatchObject({ title });
    expect(metadata.description).toBe(demoPageDescription(prospect));
    expect(JSON.stringify(metadata)).not.toContain(prospect.company);
    expect(JSON.stringify(metadata)).not.toContain("Live AI Voice Demo");
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates).toEqual({ canonical: "/for/connected-heating" });
    expect(JSON.stringify(metadata)).not.toMatch(/application\/ld\+json/i);
  });

  it("keeps /for out of robots.txt disallow and sitemap, and sends X-Robots-Tag", async () => {
    expect([...ROBOTS_DISALLOW_PATHS]).not.toContain("/for");
    expect([...ROBOTS_DISALLOW_PATHS]).not.toContain("/for/");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((url) => url.includes("/for/connected-heating"))).toBe(false);
    expect(urls.some((url) => url.includes("/for/"))).toBe(false);

    const headers = (await nextConfig.headers?.()) ?? [];
    const values = headers
      .filter(
        (rule) => rule.source === "/for" || rule.source === "/for/:path*",
      )
      .flatMap((rule) => rule.headers);
    expect(values).toEqual(
      expect.arrayContaining([
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ]),
    );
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

  it("404s unknown slugs", async () => {
    await expect(
      ForSlugPage({ params: Promise.resolve({ slug: "not-a-company" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("keeps the eyebrow sentence case in source and CSS", () => {
    const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(demoHeroEyebrow(prospect)).toBe("Built for your Tustin HVAC team");
    expect(css).toMatch(
      /\.postcard-demo-eyebrow \{[\s\S]*?text-transform: none/,
    );
    expect(css).not.toMatch(
      /\.postcard-demo-eyebrow \{[\s\S]*?text-transform: uppercase/,
    );
  });

  it("documents a one-line takedown in the README", () => {
    const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
    expect(readme).toMatch(/active:\s*false/);
    expect(readme).toContain("DEMO_PAGES_DISABLED");
    expect(readme).toContain("DEMO_VAPI_PUBLIC_KEY");
    expect(readme).toContain("DEMO_VAPI_ASSISTANT_ID_HVAC");
    expect(readme).toContain("HUBSPOT_DEMO_TOKEN");
    expect(readme).toContain("Allowed Origins");
    expect(readme).toContain("slot4:");
    expect(readme).toContain("missed-call-textback");
    expect(readme).toContain("showOffer");
    expect(readme).toContain("showMessageVincent");
    expect(readme).toContain("bookCallHref");
    expect(readme).toContain("Sarah");
    expect(readme).not.toContain("[OFFER TERMS PENDING APPROVAL]");
    expect(readme).not.toContain("$2,000");
  });
});
