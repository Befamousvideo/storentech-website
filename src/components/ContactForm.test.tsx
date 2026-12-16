import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/ContactForm";
import { persistLeadAttribution } from "@/lib/utm";

const trackGenerateLead = vi.fn();

vi.mock("@/lib/analytics", () => ({
  trackGenerateLead: () => trackGenerateLead(),
}));

afterEach(() => {
  trackGenerateLead.mockReset();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
});

describe("ContactForm generate_lead", () => {
  it("fires generate_lead on a successful submit with no PII in the analytics call", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true }),
      }),
    );

    render(<ContactForm />);
    expect(
      screen.getByText("Optional. We will use it only to reply to your request."),
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Company"), "Analytical Engines");
    await user.type(
      screen.getByLabelText("What’s broken"),
      "Leads sit in voicemail.",
    );
    await user.click(
      screen.getByRole("button", { name: "Start your AI Opportunity Map" }),
    );

    await waitFor(() => {
      expect(trackGenerateLead).toHaveBeenCalledTimes(1);
    });
    expect(trackGenerateLead).toHaveBeenCalledWith();
  });

  it("does not fire generate_lead when the honeypot is filled", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<ContactForm />);
    await user.type(screen.getByLabelText("Name"), "Bot");
    await user.type(screen.getByLabelText("Email"), "bot@example.com");
    await user.type(screen.getByLabelText("Company"), "Spam");
    await user.type(screen.getByLabelText("What’s broken"), "n/a");
    const honeypot = document.getElementById("company_website");
    expect(honeypot).toBeInstanceOf(HTMLInputElement);
    await user.type(honeypot as HTMLInputElement, "https://spam.test");
    await user.click(
      screen.getByRole("button", { name: "Start your AI Opportunity Map" }),
    );

    await waitFor(() => {
      expect(
        screen.getByText("Received. We will reply from the office."),
      ).toBeInTheDocument();
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(trackGenerateLead).not.toHaveBeenCalled();
  });

  it("posts UTM hidden fields to the inquiry endpoint", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);
    persistLeadAttribution({
      page: "restaurants",
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
      utm_term: "shift",
      utm_content: "hero",
    });

    render(<ContactForm />);
    await waitFor(() => {
      expect(document.querySelector('input[name="utm_campaign"]')).toHaveValue(
        "restaurant_shift_handoff",
      );
    });

    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Company"), "Analytical Engines");
    await user.type(
      screen.getByLabelText("What’s broken"),
      "Leads sit in voicemail.",
    );
    await user.click(
      screen.getByRole("button", { name: "Start your AI Opportunity Map" }),
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    const body = JSON.parse(
      (fetchMock.mock.calls[0]?.[1] as { body: string }).body,
    ) as Record<string, string>;
    expect(body).toMatchObject({
      page: "restaurants",
      utm_source: "einpresswire",
      utm_medium: "press_release",
      utm_campaign: "restaurant_shift_handoff",
      utm_term: "shift",
      utm_content: "hero",
    });
  });
});
