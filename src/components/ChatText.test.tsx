import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChatText } from "@/components/ChatText";
import { DEFAULT_CLOSING } from "@/lib/chat/closing";
import { BOOKING_CTA_HREF } from "@/lib/site";

describe("ChatText", () => {
  it("renders the Book a call markdown as a new-tab link", () => {
    render(<ChatText text={`If your team is juggling quotes, we can help. ${DEFAULT_CLOSING}`} />);
    const link = screen.getByRole("link", { name: "Book a call" });
    expect(link).toHaveAttribute("href", BOOKING_CTA_HREF);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link.textContent).toBe("Book a call");
  });

  it("does not turn an incomplete markdown prefix into a link while streaming", () => {
    render(<ChatText text="If you want to talk it through, [Book a call](https://cal" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText(/If you want to talk it through,/)).toBeInTheDocument();
  });
});
