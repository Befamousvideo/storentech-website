/**
 * Desktop and mobile screenshots of the Ask a Question widget.
 *
 *   npm run chat:capture
 *
 * Writes PNG files to artifacts/chat-widget/. Intercepts /api/chat so
 * greeting, streaming, discovery, and the callback form do not need a
 * live Gateway key.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page, type Route } from "playwright";

const OUT = join(process.cwd(), "artifacts", "chat-widget");
const BASE = process.env.CHAT_CAPTURE_URL?.trim() || "http://127.0.0.1:3000";

const BOOKING = "https://calendar.app.google/7KkoctujrZtnzhjU7";

function sse(events: unknown[]) {
  return events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
}

async function fulfillChat(route: Route, events: unknown[], delayMs = 0) {
  if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
  await route.fulfill({
    status: 200,
    contentType: "text/event-stream",
    body: sse(events),
  });
}

async function openWidget(page: Page) {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Ask a Question" }).click();
  await page.getByRole("dialog", { name: "Ask a Question" }).waitFor();
}

async function shot(page: Page, name: string) {
  const dialog = page.getByRole("dialog", { name: "Ask a Question" });
  await dialog.screenshot({ path: join(OUT, `${name}.png`) });
}

async function captureViewport(
  page: Page,
  prefix: string,
) {
  await page.route("**/api/chat", async (route) => {
    const body = route.request().postDataJSON() as {
      messages?: Array<{ role: string; content: string }>;
    };
    const last = body.messages?.at(-1)?.content ?? "";
    if (/call me back|callback|talk to a person|isn['’]?t helping|no thanks|rather not book/i.test(last)) {
      await fulfillChat(route, [
        { type: "start", mode: "ai" },
        {
          type: "done",
          mode: "ai",
          text: `Of course. You can request a callback and someone from StorenTech will get back to you. If it's easier later, you can also [Book a call](${BOOKING}).`,
          showCallbackForm: true,
        },
      ]);
      return;
    }
    if (/mfg company|own a/i.test(last)) {
      await fulfillChat(route, [
        { type: "start", mode: "ai" },
        {
          type: "done",
          mode: "ai",
          text: "Great, manufacturing is a good fit for this. About how many people or plants do you run?",
        },
      ]);
      return;
    }
    await fulfillChat(
      route,
      [
        { type: "start", mode: "ai" },
        { type: "delta", text: "Website chat and follow-up take the grind off missed calls. " },
        {
          type: "done",
          mode: "ai",
          text: `Website chat and follow-up take the grind off missed calls. If you want to talk it through, [Book a call](${BOOKING}) and Vincent can walk you through what would help most.`,
        },
      ],
      400,
    );
  });

  await openWidget(page);
  await shot(page, `${prefix}-greeting`);

  await page.getByRole("button", { name: "What do you automate?" }).click();
  await page.getByLabel("StorenTech assistant is typing").waitFor();
  await shot(page, `${prefix}-streaming`);
  await page.getByText(/Website chat and follow-up/).waitFor();

  await page.getByRole("textbox", { name: "Question" }).fill("I own a mfg company in LA");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await page.getByText(/how many people or plants/).waitFor();
  await shot(page, `${prefix}-discovery`);

  await page.getByRole("button", { name: "Have someone call me back" }).click();
  await page.getByLabel("Name").waitFor();
  await shot(page, `${prefix}-callback-form`);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await captureViewport(desktop, "desktop");
    await desktop.close();

    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await captureViewport(mobile, "mobile");
    await mobile.close();
  } finally {
    await browser.close();
  }
  console.log(`wrote screenshots to ${OUT}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
