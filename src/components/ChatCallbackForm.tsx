"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import styles from "@/components/FaqHelper.module.css";
import { CALLBACK_CONSENT_LABEL } from "@/lib/chat/consent-text";
import {
  legalEntitySellerLine,
  RETENTION_PERIOD,
} from "@/lib/privacy-placeholders";

type Status = "idle" | "sending" | "ok" | "error";

type ChatCallbackFormProps = {
  conversationSummary: string;
  sessionId: string | null;
  onConfirmed: (text: string) => void;
};

export function ChatCallbackForm({
  conversationSummary,
  sessionId,
  onConfirmed,
}: ChatCallbackFormProps) {
  const formId = useId();
  const widgetRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
  const sellerLine = legalEntitySellerLine();

  useEffect(() => {
    if (!siteKey || !widgetRef.current) return;
    const w = window as unknown as {
      turnstile?: {
        render: (el: HTMLElement, opts: { sitekey: string }) => string;
        reset: (id?: string) => void;
        remove: (id?: string) => void;
      };
    };
    let widgetId = "";
    function renderWidget() {
      if (!widgetRef.current || !w.turnstile) return;
      widgetId = w.turnstile.render(widgetRef.current, { sitekey: siteKey });
    }
    if (w.turnstile) {
      renderWidget();
      return () => {
        if (widgetId) w.turnstile?.remove(widgetId);
      };
    }
    const existing = document.querySelector<HTMLScriptElement>(
      "script[data-storentech-turnstile]",
    );
    if (existing) {
      existing.addEventListener("load", renderWidget);
      return () => existing.removeEventListener("load", renderWidget);
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.dataset.storentechTurnstile = "true";
    script.addEventListener("load", renderWidget);
    document.head.appendChild(script);
    return () => {
      script.removeEventListener("load", renderWidget);
      if (widgetId) w.turnstile?.remove(widgetId);
    };
  }, [siteKey]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/chat/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          company: data.get("company"),
          bestTime: data.get("bestTime"),
          company_website: data.get("company_website"),
          turnstileToken: data.get("cf-turnstile-response"),
          conversationSummary,
          sessionId,
          contactConsent: data.get("contactConsent") === "yes",
          pagePath: window.location.pathname.slice(0, 200),
          page_path: window.location.pathname.slice(0, 200),
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        text?: string;
      };
      if (!response.ok || !payload.ok || !payload.text) {
        throw new Error(payload.error || "Could not send.");
      }
      setStatus("ok");
      form.reset();
      onConfirmed(payload.text);
    } catch {
      setStatus("error");
      setMessage("Could not send this just now. Try again.");
    }
  }

  return (
    <form
      className={styles.callback}
      onSubmit={onSubmit}
      noValidate={false}
      aria-label="Request a callback"
    >
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Company website</label>
        <input
          id={`${formId}-website`}
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className={styles.callbackField}>
        <label htmlFor={`${formId}-name`}>Name</label>
        <input id={`${formId}-name`} name="name" required autoComplete="name" maxLength={200} />
      </div>
      <div className={styles.callbackField}>
        <label htmlFor={`${formId}-phone`}>Phone</label>
        <input
          id={`${formId}-phone`}
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          maxLength={40}
        />
      </div>
      <div className={styles.callbackField}>
        <label htmlFor={`${formId}-email`}>Email</label>
        <input
          id={`${formId}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={200}
        />
      </div>
      <div className={styles.callbackField}>
        <label htmlFor={`${formId}-company`}>Company</label>
        <input
          id={`${formId}-company`}
          name="company"
          required
          autoComplete="organization"
          maxLength={200}
        />
      </div>
      <div className={styles.callbackField}>
        <label htmlFor={`${formId}-time`}>Best day and time to reach you</label>
        <input
          id={`${formId}-time`}
          name="bestTime"
          required
          maxLength={200}
        />
      </div>
      {siteKey ? (
        <div
          ref={widgetRef}
          className={styles.turnstile}
          aria-label="Verification"
        />
      ) : null}
      {message ? <p className={styles.callbackError}>{message}</p> : null}
      <p className={styles.callbackNotice}>
        We use your name, phone number, email address, company, preferred
        time, and a copy of this chat to contact you about your request.
        Unless you check the optional box below, Vincent will contact you
        personally by phone or email, and we will not text you or use an
        automated, prerecorded, or AI-voice call. We send this information to
        HubSpot (our CRM) and Resend (email) and keep it for {RETENTION_PERIOD}.
        We do not sell it or share it for advertising. Please do not include
        sensitive information. See our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
      <label className={styles.callbackCheck} htmlFor={`${formId}-consent`}>
        <input
          id={`${formId}-consent`}
          name="contactConsent"
          type="checkbox"
          value="yes"
          defaultChecked={false}
        />
        <span>
          {CALLBACK_CONSENT_LABEL}
          {sellerLine ? (
            <>
              {" "}
              Seller: {sellerLine} (StorenTech AI), Orange County, California.
            </>
          ) : null}{" "}
          See our{" "}
          <Link href="/privacy#sms">Privacy Policy</Link>.
        </span>
      </label>
      <p className={styles.callbackNotice}>
        We may also add you to our marketing email list, which HubSpot sends
        for us. You can unsubscribe at any time using the link in any email.
      </p>
      <button className={styles.submit} type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending" : "Request a callback"}
      </button>
    </form>
  );
}
