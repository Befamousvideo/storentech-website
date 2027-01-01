import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "@/app/privacy/page";
import {
  PRIVACY_EMAIL,
  PUBLISH_DATE,
  RETENTION_PERIOD,
} from "@/lib/privacy-placeholders";

const phonePattern = /\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;

const source = readFileSync(
  join(process.cwd(), "src/app/privacy/page.tsx"),
  "utf8",
);

describe("/privacy advertising and retargeting", () => {
  it("omits an unfilled effective-date placeholder and describes the Trade Desk pixel", () => {
    const { container } = render(<PrivacyPage />);

    expect(screen.queryByText(/Effective date:/)).not.toBeInTheDocument();
    expect(container.textContent ?? "").not.toContain(PUBLISH_DATE);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Advertising and retargeting",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/law firm and contractor pages/i),
    ).toBeInTheDocument();
    expect(container.textContent).toMatch(/The Trade Desk/);
    expect(container.textContent).toMatch(/pixel is on by default/i);
    expect(
      screen.getByText(/does not collect what you type into our forms or chat/i),
    ).toBeInTheDocument();
    expect(container.textContent).toMatch(/Global Privacy Control/);
    const advertising = screen.getByRole("heading", {
      level: 2,
      name: "Advertising and retargeting",
    }).parentElement;
    expect(
      advertising?.querySelector('a[href="/privacy-choices"]'),
    ).toHaveTextContent("Your Privacy Choices");
    expect(container.textContent).not.toMatch(/\bMeta\b/);
    expect(source).not.toMatch(/\bMeta\b/);

    expect(container.textContent).toMatch(
      /Google Analytics and Vercel Analytics to understand site traffic/i,
    );
    expect(container.textContent).toMatch(/Google Analytics sets cookies/i);
    expect(
      screen.getAllByRole("link", { name: "Google's browser add-on" })[0],
    ).toHaveAttribute("href", "https://tools.google.com/dlpage/gaoptout");
    expect(container.textContent).toMatch(/does not use cookies/i);
    expect(container.textContent).not.toMatch(/\bfree\b/i);
    expect(
      screen.getByRole("heading", { level: 2, name: "Website chat transcripts" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Talk to Sarah voice chat" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 4,
        name: "Do Not Sell or Share My Personal Information",
      }),
    ).toBeInTheDocument();
    expect(container.textContent).toMatch(/Ask a Question chat/i);
    expect(container.textContent).toMatch(/do not save your IP address/i);
    expect(container.textContent).toMatch(/AI assistant, not a person/i);
    expect(container.textContent).toMatch(/HubSpot/);
    expect(container.textContent).toMatch(/Resend/);
    expect(container.textContent).toMatch(/Neon/);
    expect(container.textContent).toMatch(/Cloudflare Turnstile/);
    expect(container.textContent).toMatch(/Vapi/);
    expect(container.textContent).toContain(RETENTION_PERIOD);
    expect(container.textContent).toContain(PRIVACY_EMAIL);
    expect(container.textContent).toMatch(
      /may be made by a person or, if you agree on the callback form/,
    );
    expect(container.textContent).not.toMatch(
      /Callbacks requested through the website chat are made by Vincent personally/,
    );
    expect(container.textContent).toMatch(/optional phone number/);
    expect(container.textContent).toMatch(/Vercel Analytics/i);
    expect(container.textContent).not.toMatch(/kept as part of our contact records/);
    expect(source).not.toMatch(/LEGAL REVIEW/);
  });

  it("puts the privacy request email in mailto links and does not print a phone number", () => {
    const { container } = render(<PrivacyPage />);
    const html = container.innerHTML;

    expect(html).toContain(`mailto:${PRIVACY_EMAIL}`);
    expect(html).not.toContain("tel:");
    expect(html).not.toMatch(phonePattern);
  });
});
