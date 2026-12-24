import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteChrome } from "@/components/SiteChrome";
import { nav, servicesNavItems, site } from "@/lib/site";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

import { usePathname } from "next/navigation";

describe("SiteChrome FAQ helper mount", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue("/");
  });

  it("mounts the closed FAQ helper on marketing pages", () => {
    render(
      <SiteChrome>
        <p>home</p>
      </SiteChrome>,
    );

    expect(screen.getByRole("button", { name: "Ask a Question" })).toBeInTheDocument();
    const primary = screen.getByRole("navigation", { name: "Primary" });
    for (const item of nav) {
      expect(
        within(primary).getByRole("link", { name: new RegExp(`^${item.label}$`) }),
      ).toBeInTheDocument();
    }
    expect(
      within(primary).getByRole("link", { name: /^Services$/ }),
    ).toHaveAttribute("href", "/services");
    expect(servicesNavItems).toHaveLength(9);
    const servicesToggle = within(primary).getByRole("link", {
      name: /^Services$/,
    });
    expect(servicesToggle).toHaveAttribute("aria-haspopup", "true");
    const dropdown = primary.querySelector(".nav-dropdown");
    expect(dropdown).not.toBeNull();
    for (const child of servicesNavItems) {
      const link = dropdown?.querySelector(`a[href="${child.href}"]`);
      expect(link, child.href).not.toBeNull();
      expect(link).toHaveTextContent(child.label);
    }
    expect(servicesNavItems[8].label).toBe(
      "Private and local AI (add-on, last)",
    );
    expect(servicesNavItems[8].label).not.toMatch(/Spark|NVIDIA|DGX/);
  });

  it("keeps primary nav available while the helper is open", async () => {
    const user = userEvent.setup();
    render(
      <SiteChrome>
        <p>home</p>
      </SiteChrome>,
    );

    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    expect(screen.getByRole("dialog", { name: "Ask a Question" })).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Primary" }),
    ).toBeInTheDocument();
  });

  it("does not mount the FAQ helper on quiet /for pages", () => {
    vi.mocked(usePathname).mockReturnValue("/for/kei-concepts");
    render(
      <SiteChrome>
        <p>preview</p>
      </SiteChrome>,
    );

    expect(screen.queryByRole("button", { name: "Ask a Question" })).not.toBeInTheDocument();
    expect(screen.queryByText("Ask a Question")).not.toBeInTheDocument();
  });

  it("shows only the logo mark and demo footer on postcard prospect pages", () => {
    vi.mocked(usePathname).mockReturnValue("/for/connected-heating");
    const { container } = render(
      <SiteChrome>
        <p>demo</p>
      </SiteChrome>,
    );

    expect(screen.queryByRole("button", { name: "Ask a Question" })).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Primary" })).not.toBeInTheDocument();
    expect(container.querySelector("header .logo-word")).toBeNull();
    expect(container.querySelector("header .logo-ai")).toBeNull();
    expect(container.querySelector("header .logo-mark")).not.toBeNull();
    const footer = container.querySelector("footer")?.textContent ?? "";
    expect(footer).toContain(
      "© 2026 StorenTech AI. All rights reserved. Orange County, California.",
    );
    expect(footer).toContain(
      "This demo page was made for your business and does not imply endorsement.",
    );
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(footer).not.toContain("[Privacy Policy link]");
    expect((footer.match(/StorenTech/g) ?? []).length).toBe(1);
  });
});

describe("header layout", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue("/");
  });

  it("omits the phone badge and compact interview CTA from the marketing header bar", () => {
    const { container } = render(
      <SiteChrome>
        <p>home</p>
      </SiteChrome>,
    );
    const header = container.querySelector("header.site-header");
    const actions = header?.querySelector(".header-actions");
    expect(actions?.querySelector(".header-sarah-phone")).toBeNull();
    expect(actions?.querySelector("a.btn-solid")).toBeNull();
    expect(
      header?.querySelector(".mobile-actions a.btn-solid"),
    ).toHaveTextContent(site.offer.interviewCta);
  });

  it("keeps desktop nav in the remaining header space after dropping header boxes", () => {
    const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toMatch(
      /\.site-header:not\(\.site-header-law\) \.header-inner:not\(\.header-inner-slim\) \{[\s\S]*?grid-template-columns: auto minmax\(0, 1fr\)/,
    );
    expect(css).toMatch(
      /@media \(min-width: 981px\) \{[\s\S]*?\.site-header:not\(\.site-header-law\) \.header-actions \{[\s\S]*?display: none/,
    );
    expect(css).toMatch(
      /@media \(max-width: 980px\) \{[\s\S]*?\.site-header:not\(\.site-header-law\) \.header-actions \{[\s\S]*?display: flex/,
    );
  });
});
