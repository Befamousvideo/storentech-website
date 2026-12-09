import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import OpportunityPage from "@/app/opportunity/page";
import { leftoverPrices, PUBLISHED_MAP_PRICE } from "@/lib/leftover-free";
import { site } from "@/lib/site";

const heading = "Predictable AI costs";
const firstParagraph =
  "AI costs stay predictable when each job uses the right model, and when you track cost per result — what it costs to handle one ticket or qualify one lead — not only the monthly bill. Routine work can run on cheaper models. Harder reasoning can use stronger ones. That way you are not paying top-model rates for simple tasks, and you can still spend more where judgment matters.";
const secondParagraphLead =
  `The AI Opportunity Map shows what an automation will cost to run next to its return, so you can decide with both numbers in view. ${PUBLISHED_MAP_PRICE} For a fuller walkthrough, see`;
const blogTitle = "What AI Really Costs Per Task, and How to Keep It Predictable";

describe("Opportunity page Predictable AI costs section", () => {
  it("renders the approved heading, copy, and blog link after the existing lede", () => {
    const { container } = render(<OpportunityPage />);
    const sections = [...container.querySelectorAll("section.section")];

    expect(sections).toHaveLength(2);
    expect(sections[0]?.textContent).toContain(site.offer.later);
    expect(sections[0]?.textContent).toContain(site.offer.services);
    expect(sections[0]?.querySelector("h2")).toBeNull();

    const costs = sections[1];
    expect(costs?.querySelector("h2")).toHaveTextContent(heading);
    expect(costs?.querySelectorAll("p.lede")).toHaveLength(2);
    expect(screen.getByRole("heading", { level: 2, name: heading })).toBe(
      costs?.querySelector("h2"),
    );
    expect(screen.getByText(firstParagraph)).toHaveClass("lede");
    expect(costs?.textContent).toContain(secondParagraphLead);
    expect(costs?.textContent).toContain(PUBLISHED_MAP_PRICE);
    expect(costs?.textContent).not.toMatch(/from\s+\$\s?1,?000/i);
    expect(costs?.textContent).not.toMatch(/paid engagement from/i);
    expect(leftoverPrices(costs?.textContent ?? "")).toEqual([]);
    expect(costs?.textContent).toContain(`${blogTitle}.`);

    const link = screen.getByRole("link", { name: blogTitle });
    expect(link).toHaveAttribute("href", "/blog/what-ai-really-costs-per-task");
    expect(link.parentElement).toHaveClass("lede");
    expect(costs).toContainElement(link);
  });

  it("keeps the Predictable AI costs source on the published price phrase", () => {
    const source = readFileSync(
      join(process.cwd(), "src/app/opportunity/page.tsx"),
      "utf8",
    );
    expect(source).toContain("Predictable AI costs");
    expect(source).toContain("{site.offer.priceLine}");
    expect(source).not.toMatch(/from\s+\$\s?1,?000/i);
    expect(source).not.toMatch(/paid engagement from/i);
    expect(leftoverPrices(source.split("{site.offer.priceLine}").join(PUBLISHED_MAP_PRICE))).toEqual(
      [],
    );
  });
});
