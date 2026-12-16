import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatCallbackForm } from "@/components/ChatCallbackForm";
import { leftoverFree } from "@/lib/leftover-free";
import { RETENTION_PERIOD } from "@/lib/privacy-placeholders";

describe("ChatCallbackForm consent", () => {
  it("keeps the optional calls-and-texts box unchecked and still submits without it", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async () =>
      Response.json({ ok: true, text: "Thanks, your callback request is in. Vincent will follow up with you." }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const confirmed: string[] = [];
    render(
      <ChatCallbackForm
        conversationSummary="Visitor: hello"
        sessionId="11111111-1111-4111-8111-111111111111"
        onConfirmed={(text) => confirmed.push(text)}
      />,
    );

    const box = screen.getByRole("checkbox");
    expect(box).not.toBeChecked();
    expect(box).not.toBeRequired();
    expect(screen.getByText(new RegExp(RETENTION_PERIOD))).toBeInTheDocument();
    expect(screen.queryByText(/LEGAL ENTITY/)).not.toBeInTheDocument();
    expect(leftoverFree(screen.getByRole("form").textContent ?? "")).toBeNull();

    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Phone"), "7145550100");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Company"), "Orange Machine");
    await user.type(screen.getByLabelText("Best day and time to reach you"), "Tuesday after 2");
    await user.click(screen.getByRole("button", { name: "Request a callback" }));

    expect(fetchMock).toHaveBeenCalled();
    const call = fetchMock.mock.calls.at(0) as unknown as
      | [string, RequestInit?]
      | undefined;
    const body = JSON.parse(String(call?.[1]?.body ?? "{}")) as {
      contactConsent?: boolean;
      pagePath?: string;
    };
    expect(body.contactConsent).toBe(false);
    expect(body.pagePath).toBeTruthy();
    expect(confirmed[0]).toMatch(/callback request is in/);
    expect(confirmed[0]).toMatch(/Vincent will follow up with you/);
    vi.unstubAllGlobals();
  });
});
