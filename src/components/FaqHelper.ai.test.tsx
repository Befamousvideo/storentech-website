import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/chat/public-flag", async () => {
  const actual = await vi.importActual<typeof import("@/lib/chat/public-flag")>(
    "@/lib/chat/public-flag",
  );
  return { ...actual, PUBLIC_AI_CHAT_ENABLED: true };
});

import { FaqHelper } from "@/components/FaqHelper";

describe("FaqHelper AI chrome", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not show the old disclaimer or unknowns line", async () => {
    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    expect(screen.getByRole("dialog", { name: "Ask a Question" })).toBeInTheDocument();
    expect(screen.queryByText(/Reviewed website facts only/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/not live generative AI/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Grounded on reviewed StorenTech/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknowns stay unknown/i)).not.toBeInTheDocument();
  });

  it("keeps Ask a Question after a mode:ai reply", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        headers: { get: () => "application/json" },
        json: async () => ({
          ok: true,
          mode: "ai",
          text: "The first paid step is an AI Opportunity Map.",
          intent: "ai",
          matched: false,
          sources: [],
          showHandoff: true,
        }),
      })),
    );

    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.type(
      screen.getByRole("textbox", { name: "Question" }),
      "What is an AI Opportunity Map?",
    );
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(await screen.findByText(/first paid step/i)).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Ask a Question" })).toBeInTheDocument();
    expect(screen.queryByText(/not live generative AI/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknowns stay unknown/i)).not.toBeInTheDocument();
  });
});
