"use client";

import Script from "next/script";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";

export const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export const TURNSTILE_CLIENT_ERROR =
  "Could not verify this request. Refresh the page and try again.";

export function publicTurnstileSiteKey() {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
}

export type TurnstileWidgetApi = {
  getToken: () => string;
  reset: () => void;
};

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      appearance?: "always" | "execute" | "interaction-only";
      size?: "normal" | "compact" | "flexible";
      theme?: "light" | "dark" | "auto";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
      "timeout-callback"?: () => void;
    },
  ) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
  getResponse: (widgetId: string) => string;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function TurnstileWidget({
  apiRef,
}: {
  apiRef?: MutableRefObject<TurnstileWidgetApi | null>;
}) {
  const siteKey = publicTurnstileSiteKey();
  const hostRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const tokenRef = useRef("");
  const [ready, setReady] = useState(false);

  const assignApi = useCallback(() => {
    if (!apiRef) return;
    apiRef.current = {
      getToken: () => {
        if (tokenRef.current) return tokenRef.current;
        const widgetId = widgetIdRef.current;
        if (widgetId && window.turnstile) {
          return window.turnstile.getResponse(widgetId) || "";
        }
        return "";
      },
      reset: () => {
        tokenRef.current = "";
        const widgetId = widgetIdRef.current;
        if (widgetId && window.turnstile) {
          window.turnstile.reset(widgetId);
        }
      },
    };
  }, [apiRef]);

  useEffect(() => {
    assignApi();
    return () => {
      if (apiRef) apiRef.current = null;
    };
  }, [apiRef, assignApi]);

  useEffect(() => {
    if (!siteKey || !ready) return;
    const host = hostRef.current;
    const turnstile = window.turnstile;
    if (!host || !turnstile) return;

    const widgetId = turnstile.render(host, {
      sitekey: siteKey,
      appearance: "interaction-only",
      size: "flexible",
      theme: "auto",
      callback: (token) => {
        tokenRef.current = token;
      },
      "expired-callback": () => {
        tokenRef.current = "";
      },
      "error-callback": () => {
        tokenRef.current = "";
      },
      "timeout-callback": () => {
        tokenRef.current = "";
      },
    });
    widgetIdRef.current = widgetId;
    assignApi();

    return () => {
      turnstile.remove(widgetId);
      widgetIdRef.current = null;
      tokenRef.current = "";
    };
  }, [siteKey, ready, assignApi]);

  if (!siteKey) return null;

  return (
    <div className="turnstile-slot">
      <Script
        id="cf-turnstile"
        src={TURNSTILE_SCRIPT_SRC}
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div
        ref={hostRef}
        className="turnstile-widget"
        aria-label="Security check"
      />
    </div>
  );
}
