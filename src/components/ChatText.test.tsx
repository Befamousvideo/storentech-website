import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatText } from "@/components/ChatText";
import { CALLBACK_INVITE } from "@/lib/chat/callback";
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

  it("renders a bare Book a call phrase and a request a callback control", async () => {
    const onCallbackClick = vi.fn();
    const user = userEvent.setup();
    render(
      <ChatText
        text={`${CALLBACK_INVITE} You can also Book a call later.`}
        onCallbackClick={onCallbackClick}
      />,
    );
    expect(screen.getAllByRole("link", { name: "Book a call" }).length).toBeGreaterThan(0);
    const callback = screen.getByRole("button", { name: "request a callback" });
    await user.click(callback);
    expect(onCallbackClick).toHaveBeenCalledTimes(1);
  });

  it("does not turn an incomplete markdown prefix into a link while streaming", () => {
    render(<ChatText text="If you want to talk it through, [Book a call](https://cal" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText(/If you want to talk it through,/)).toBeInTheDocument();
  });
});
