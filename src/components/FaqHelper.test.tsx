import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FaqHelper } from "@/components/FaqHelper";
import { DEFAULT_CHIPS } from "@/lib/chat/chips";
import { CHAT_PERSONA } from "@/lib/chat/persona";
import { CHAT_BOOK_CTA } from "@/lib/chat/public-flag";
import { BOOKING_CTA_HREF, interviewCtaHref, offer } from "@/lib/site";

function chatWidgetCss() {
  return readFileSync(join(process.cwd(), "src/components/FaqHelper.module.css"), "utf8");
}

function expectNormalCase(element: HTMLElement) {
  const style = getComputedStyle(element);
  expect(style.textTransform).not.toBe("uppercase");
  expect(style.textTransform).not.toBe("capitalize");
  expect(style.fontVariant).not.toMatch(/small-caps/i);
}

function isVoiceSessionGet(input: RequestInfo | URL, init?: RequestInit) {
  return String(input).includes("/api/voice/session") && init?.method !== "POST";
}

function stubFetch(
  impl: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> | Response = () => {
    throw new Error("offline");
  },
) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    if (isVoiceSessionGet(input, init)) {
      return Response.json({ ok: true, enabled: false, maxSeconds: 300 });
    }
    return impl(input, init);
  });
}

describe("FaqHelper", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", stubFetch());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("locks launcher and panel labels to exactly Ask a Question", async () => {
    const user = userEvent.setup();
    const { container } = render(<FaqHelper />);

    const launcher = screen.getByRole("button", { name: "Ask a Question" });
    expect(launcher.textContent).toBe("Ask a Question");
    expect(launcher).toHaveAttribute("aria-label", "Ask a Question");
    expect(launcher).toHaveAttribute("title", "Ask a Question");
    expectNormalCase(launcher);
    expect(container.textContent).not.toMatch(/FAQ/i);

    await user.click(launcher);

    const heading = screen.getByRole("heading", { level: 2, name: "Ask a Question" });
    expect(heading.textContent).toBe("Ask a Question");
    expect(heading.getAttribute("aria-label")).toBeNull();
    expectNormalCase(heading);
    const dialog = screen.getByRole("dialog", { name: "Ask a Question" });
    expect(dialog).toHaveAccessibleName("Ask a Question");
    expect(dialog.textContent).not.toMatch(/FAQ/i);
    expect(screen.queryByText(/FAQ help/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/FAQ assistance/i)).not.toBeInTheDocument();

    const ask = screen.getByRole("button", { name: "Ask" });
    expect(ask.textContent).toBe("Ask");
    expectNormalCase(ask);

    await user.type(
      screen.getByRole("textbox", { name: "Question" }),
      "What is an AI Opportunity Map?",
    );
    await user.click(ask);
    const you = screen.getByText("You");
    const helper = screen.getAllByText(CHAT_PERSONA.name).find((node) => node.tagName === "SPAN");
    expect(you.textContent).toBe("You");
    expect(helper?.textContent).toBe(CHAT_PERSONA.name);
    expectNormalCase(you);
    expectNormalCase(helper!);
  });

  it("does not set uppercase or small-caps in the chat widget CSS module", () => {
    const css = chatWidgetCss();
    expect(css).not.toMatch(/text-transform\s*:\s*uppercase/i);
    expect(css).not.toMatch(/font-variant(?:-caps)?\s*:\s*small-caps/i);
    expect(css).not.toMatch(/letter-spacing\s*:\s*0\.1[0-9]*em/);
    expect(css).toMatch(/font-size:\s*16px/);
    expect(css).toMatch(/100dvh/);
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).toMatch(/safe-area-inset-bottom/);
    expect(css).toMatch(/background:\s*var\(--gold\)/);
  });

  it("opens the booking URL from the Book a call chip", async () => {
    const open = vi.fn();
    vi.stubGlobal("open", open);
    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.click(screen.getByRole("button", { name: "Book a call" }));
    expect(open).toHaveBeenCalledWith(BOOKING_CTA_HREF, "_blank", "noopener,noreferrer");
    expect(fetch).not.toHaveBeenCalledWith(
      "/api/chat",
      expect.objectContaining({
        headers: expect.objectContaining({ Accept: "text/event-stream" }),
      }),
    );
  });

  it("stays closed until opened, then is labeled Ask a Question", async () => {
    const user = userEvent.setup();
    render(<FaqHelper />);

    const launcher = screen.getByRole("button", { name: "Ask a Question" });
    expect(launcher).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Start AI Opportunity Map interview/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: CHAT_BOOK_CTA })).not.toBeInTheDocument();

    await user.click(launcher);
    const dialog = screen.getByRole("dialog", { name: "Ask a Question" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.queryByText(/not live generative AI/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/cannot book appointments or take payments/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknowns stay unknown/i)).not.toBeInTheDocument();
    expect(screen.getByText(CHAT_PERSONA.greeting)).toBeInTheDocument();
    expect(screen.getAllByText("Sarah").length).toBeGreaterThan(0);
    expect(screen.getAllByText(CHAT_PERSONA.name).length).toBeGreaterThan(0);
    expect(screen.getByText(CHAT_PERSONA.roleLine)).toBeInTheDocument();
    for (const chip of DEFAULT_CHIPS) {
      expect(screen.getByRole("button", { name: chip })).toBeInTheDocument();
    }

    expect(screen.queryByRole("link", { name: /Start AI Opportunity Map interview/i })).not.toBeInTheDocument();
    const booking = screen.getByRole("link", { name: CHAT_BOOK_CTA });
    expect(booking).toHaveAttribute("href", BOOKING_CTA_HREF);
    const interview = screen.getByRole("link", { name: offer.interviewCtaShort });
    expect(interview).toHaveAttribute("href", interviewCtaHref);
    expect(interview.getAttribute("href")).not.toContain("onboarding.storentechai.com");
    expect(dialog.innerHTML).not.toContain("onboarding.storentechai.com");
    expect(screen.getByText(/You're chatting with an AI assistant/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(screen.queryByRole("button", { name: "Talk to Sarah" })).not.toBeInTheDocument();
    expectNormalCase(screen.getByText(/You're chatting with an AI assistant/));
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

    expect(await screen.findByText(/comprehensive deep-dive report/i)).toBeInTheDocument();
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

    const dialog = await screen.findByRole("dialog");
    expect(await screen.findByText(/does not collect/i)).toBeInTheDocument();
    expect(dialog.textContent).toMatch(/does not collect/i);
    expect(dialog.innerHTML).not.toContain("tel:");
    expect(dialog.innerHTML).not.toContain("mailto:");
    expect(dialog.textContent).not.toContain("714");
    expect(dialog.textContent).not.toContain("buy.stripe.com");
    expect(dialog.textContent).not.toContain("6oU14ngeE5w1a8wd7RdjO00");
  });

  it("requests a token stream and renders deltas as they arrive", async () => {
    const body = [
      'data: {"type":"start","mode":"ai"}',
      "",
      'data: {"type":"delta","text":"Missed calls leak revenue. "}',
      "",
      'data: {"type":"done","mode":"ai","text":"Missed calls leak revenue. If you want to talk it through, [Book a call](https://calendar.app.google/7KkoctujrZtnzhjU7) and Vincent can walk you through what would help most."}',
      "",
    ].join("\n");
    const fetchMock = stubFetch(async () =>
      new Response(body, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.click(
      screen.getByRole("button", { name: "How do I get started?" }),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/chat",
      expect.objectContaining({
        headers: expect.objectContaining({ Accept: "text/event-stream" }),
      }),
    );
    const chatCall = fetchMock.mock.calls.find((call) => call[0] === "/api/chat") as
      | [string, { body?: string }]
      | undefined;
    const sent = JSON.parse(chatCall?.[1]?.body ?? "{}") as {
      sessionId?: string;
      messages?: unknown;
    };
    expect(sent.sessionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(Array.isArray(sent.messages)).toBe(true);
    expect(await screen.findByText(/Missed calls leak revenue/)).toBeInTheDocument();
    expect(screen.getByRole("dialog").textContent).toMatch(/Book a call/);
  });

  it("replaces a filtered stream with the matched answer", async () => {
    const body = [
      'data: {"type":"start","mode":"ai"}',
      "",
      'data: {"type":"replace","mode":"matched","text":"An AI Opportunity Map is a comprehensive deep-dive report on your business. Book a call."}',
      "",
    ].join("\n");
    vi.stubGlobal(
      "fetch",
      stubFetch(async () =>
        new Response(body, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        }),
      ),
    );

    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.click(
      screen.getByRole("button", { name: "What do you automate?" }),
    );
    expect(await screen.findByText(/comprehensive deep-dive report|website chat|sales follow-up/i)).toBeInTheDocument();
    expect(screen.queryByText(/One moment/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(`${CHAT_PERSONA.name} is typing`)).not.toBeInTheDocument();
  });

  it("shows the callback form after a decline and keeps Book a call clickable in the stream", async () => {
    const body = [
      'data: {"type":"start","mode":"ai"}',
      "",
      'data: {"type":"done","mode":"ai","text":"No problem. If a call is not the right next step, leave your name, phone, email, company, and a good time to reach you, and Vincent will call you back.","showCallbackForm":true}',
      "",
    ].join("\n");
    vi.stubGlobal(
      "fetch",
      stubFetch(async () =>
        new Response(body, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        }),
      ),
    );

    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.type(
      screen.getByRole("textbox", { name: "Question" }),
      "no thanks, I don't want to book a call",
    );
    await user.click(screen.getByRole("button", { name: "Ask" }));
    expect(await screen.findByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Phone")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Company")).toBeInTheDocument();
    expect(screen.getByLabelText("Best day and time to reach you")).toBeInTheDocument();
  });

  it("shows a typing indicator until the first streamed token", async () => {
    let release: ((value: Response) => void) | undefined;
    const gate = new Promise<Response>((resolve) => {
      release = resolve;
    });
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        if (isVoiceSessionGet(input, init)) {
          return Promise.resolve(Response.json({ ok: true, enabled: false, maxSeconds: 300 }));
        }
        return gate;
      }),
    );

    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.click(screen.getByRole("button", { name: "What do you automate?" }));

    expect(
      await screen.findByLabelText(`${CHAT_PERSONA.name} is typing`),
    ).toBeInTheDocument();

    const body = [
      'data: {"type":"start","mode":"ai"}',
      "",
      'data: {"type":"delta","text":"Website chat and follow-up take the grind off."}',
      "",
      'data: {"type":"done","mode":"ai","text":"Website chat and follow-up take the grind off. If you want to talk it through, [Book a call](https://calendar.app.google/7KkoctujrZtnzhjU7) and Vincent can walk you through what would help most."}',
      "",
    ].join("\n");
    release?.(
      new Response(body, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
      }),
    );

    expect(await screen.findByText(/Website chat and follow-up/)).toBeInTheDocument();
    expect(screen.queryByLabelText(`${CHAT_PERSONA.name} is typing`)).not.toBeInTheDocument();
  });

  it("offers Book a call and the callback form from Have someone call me back", async () => {
    const body = [
      'data: {"type":"start","mode":"ai"}',
      "",
      'data: {"type":"done","mode":"ai","text":"I can connect you with Vincent right away: [Book a call](https://calendar.app.google/7KkoctujrZtnzhjU7) if you want to talk now, or leave a callback and he will reach you.","showCallbackForm":true}',
      "",
    ].join("\n");
    vi.stubGlobal(
      "fetch",
      stubFetch(async () =>
        new Response(body, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        }),
      ),
    );

    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    await user.click(screen.getByRole("button", { name: "Have someone call me back" }));
    expect(await screen.findByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByRole("dialog").textContent).toMatch(/Book a call/);
  });

  it("traps focus in the panel and labels the composer", async () => {
    const user = userEvent.setup();
    render(<FaqHelper />);
    await user.click(screen.getByRole("button", { name: "Ask a Question" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("textbox", { name: "Question" })).toHaveAccessibleName("Question");
    expect(screen.getByRole("log")).toHaveAttribute("aria-live", "polite");

    const close = screen.getByRole("button", { name: "Close Ask a Question" });
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("link", { name: offer.interviewCtaShort })).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
  });
});
