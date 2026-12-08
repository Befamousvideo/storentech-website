import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AI_CHAT_DISCLAIMER,
  FAQ_CHAT_DISCLAIMER,
} from "@/lib/chat/disclaimer";

vi.mock("@/lib/chat/public-flag", async () => {
  const actual = await vi.importActual<typeof import("@/lib/chat/public-flag")>(
    "@/lib/chat/public-flag",
  );
  return { ...actual, PUBLIC_AI_CHAT_ENABLED: true };
});

import { FaqHelper } from "@/components/FaqHelper";

describe("FaqHelper AI disclaimer", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the FAQ disclaimer until the server returns mode:ai", async () => {
    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "FAQ help" }));
    expect(screen.getByText(FAQ_CHAT_DISCLAIMER)).toBeInTheDocument();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          ok: true,
          mode: "faq",
          text: "I don't have a reviewed website answer for that.",
          intent: "unknown",
          matched: false,
          sources: [],
          showHandoff: true,
        }),
      })),
    );

    await user.type(
      screen.getByRole("textbox", { name: "Question" }),
      "How many DGX Sparks do you have?",
    );
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(await screen.findByText(/don't have a reviewed website answer/i)).toBeInTheDocument();
    expect(screen.getByText(FAQ_CHAT_DISCLAIMER)).toBeInTheDocument();
  });

  it("switches to the AI disclaimer after a mode:ai reply", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          ok: true,
          mode: "ai",
          text: "The AI Opportunity Map is the paid first step.",
          intent: "ai",
          matched: false,
          sources: [],
          showHandoff: true,
        }),
      })),
    );

    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "FAQ help" }));
    await user.type(
      screen.getByRole("textbox", { name: "Question" }),
      "What is an AI Opportunity Map?",
    );
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(await screen.findByText(/paid first step/i)).toBeInTheDocument();
    expect(screen.getByText(AI_CHAT_DISCLAIMER)).toBeInTheDocument();
    expect(screen.queryByText(/not live generative AI/i)).not.toBeInTheDocument();
  });
});
