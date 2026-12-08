import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FaqHelper } from "@/components/FaqHelper";
import { BOOKING_CTA_HREF, INTERVIEW_CTA_ATTR, site } from "@/lib/site";

describe("FaqHelper", () => {
  it("locks launcher and panel labels to exactly Ask a Question", async () => {
    const user = userEvent.setup();
    const { container } = render(<FaqHelper />);

    const launcher = screen.getByRole("button", { name: "Ask a Question" });
    expect(launcher.textContent).toBe("Ask a Question");
    expect(launcher).toHaveAttribute("aria-label", "Ask a Question");
    expect(launcher).toHaveAttribute("title", "Ask a Question");
    expect(getComputedStyle(launcher).textTransform).not.toBe("uppercase");
    expect(container.textContent).not.toMatch(/FAQ/i);

    await user.click(launcher);

    const heading = screen.getByRole("heading", { level: 2, name: "Ask a Question" });
    expect(heading.textContent).toBe("Ask a Question");
    expect(heading.getAttribute("aria-label")).toBeNull();
    const dialog = screen.getByRole("dialog", { name: "Ask a Question" });
    expect(dialog).toHaveAccessibleName("Ask a Question");
    expect(dialog.textContent).not.toMatch(/FAQ/i);
    expect(screen.queryByText(/FAQ help/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/FAQ assistance/i)).not.toBeInTheDocument();
  });

  it("stays closed until opened, then is labeled Ask a Question", async () => {
    const user = userEvent.setup();
    render(<FaqHelper />);

    const launcher = screen.getByRole("button", { name: "Ask a Question" });
    expect(launcher).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: site.offer.interviewCta })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: site.offer.bookingCta })).not.toBeInTheDocument();

    await user.click(launcher);
    expect(screen.getByRole("dialog", { name: "Ask a Question" })).toBeInTheDocument();
    expect(screen.queryByText(/not live generative AI/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/cannot book appointments or take payments/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknowns stay unknown/i)).not.toBeInTheDocument();
    expect(screen.getByText("Ask a service or process question.")).toBeInTheDocument();

    const handoff = screen.getByRole("link", { name: site.offer.interviewCta });
    expect(handoff).toHaveAttribute("href", site.interviewCtaHref);
    expect(handoff).toHaveAttribute("data-cta", INTERVIEW_CTA_ATTR);
    const booking = screen.getByRole("link", { name: site.offer.bookingCta });
    expect(booking).toHaveAttribute("href", BOOKING_CTA_HREF);
  });

  it("answers a known question and returns focus after Escape", async () => {
    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.type(
      screen.getByRole("textbox", { name: "Question" }),
      "What is an AI Opportunity Map?",
    );
    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(screen.getByText(/comprehensive deep-dive report/i)).toBeInTheDocument();
    expect(screen.queryByText(/Source:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/2026-11-20\.preview\.1/)).not.toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ask a Question" })).toHaveFocus();
  });

  it("does not expose contact or pay details for those requests", async () => {
    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.type(
      screen.getByRole("textbox", { name: "Question" }),
      "What's your phone number and Stripe link?",
    );
    await user.keyboard("{Enter}");

    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toMatch(/does not collect/i);
    expect(dialog.innerHTML).not.toContain("tel:");
    expect(dialog.innerHTML).not.toContain("mailto:");
    expect(dialog.textContent).not.toContain("714");
    expect(dialog.textContent).not.toContain("buy.stripe.com");
    expect(dialog.textContent).not.toContain("6oU14ngeE5w1a8wd7RdjO00");
  });
});
