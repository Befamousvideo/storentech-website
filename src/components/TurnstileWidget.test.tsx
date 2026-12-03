import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, waitFor } from "@testing-library/react";
import type { MutableRefObject } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  TURNSTILE_SCRIPT_SRC,
  TurnstileWidget,
  type TurnstileWidgetApi,
} from "@/components/TurnstileWidget";

vi.mock("next/script", async () => {
  const React = await import("react");
  return {
    default: function Script({
      onReady,
      src,
      id,
    }: {
      onReady?: () => void;
      src?: string;
      id?: string;
    }) {
      React.useEffect(() => {
        onReady?.();
      }, [onReady]);
      return React.createElement("script", {
        "data-testid": "turnstile-script",
        id,
        src,
      });
    },
  };
});

const ALWAYS_PASS_SITE_KEY = "1x00000000000000000000AA";

afterEach(() => {
  vi.unstubAllEnvs();
  delete window.turnstile;
});

describe("TurnstileWidget", () => {
  it("does not load the Cloudflare script from the root layout", () => {
    const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");
    expect(layout).not.toContain("challenges.cloudflare.com");
    expect(TURNSTILE_SCRIPT_SRC).toContain(
      "challenges.cloudflare.com/turnstile/v0/api.js",
    );
    expect(TURNSTILE_SCRIPT_SRC).toContain("render=explicit");
  });

  it("renders nothing and loads no script when the site key is unset", () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    const { container } = render(<TurnstileWidget />);
    expect(container).toBeEmptyDOMElement();
    expect(document.querySelector("script[src*='turnstile']")).toBeNull();
  });

  it("renders a managed interaction-only widget when the site key is set", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", ALWAYS_PASS_SITE_KEY);
    const renderMock = vi.fn().mockReturnValue("widget-1");
    const getResponse = vi.fn(() => "dummy-token");
    const reset = vi.fn();
    const remove = vi.fn();
    window.turnstile = {
      render: renderMock,
      getResponse,
      reset,
      remove,
    };

    const apiRef: MutableRefObject<TurnstileWidgetApi | null> = { current: null };
    const { getByLabelText, getByTestId } = render(<TurnstileWidget apiRef={apiRef} />);

    expect(getByTestId("turnstile-script")).toHaveAttribute("src", TURNSTILE_SCRIPT_SRC);
    expect(getByLabelText("Security check")).toBeInTheDocument();

    await waitFor(() => {
      expect(renderMock).toHaveBeenCalledTimes(1);
    });
    expect(renderMock).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({
        sitekey: ALWAYS_PASS_SITE_KEY,
        appearance: "interaction-only",
        size: "flexible",
      }),
    );
    expect(apiRef.current?.getToken()).toBe("dummy-token");
    apiRef.current?.reset();
    expect(reset).toHaveBeenCalledWith("widget-1");
  });
});
