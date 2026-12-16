"use client";

import { FormEvent, useEffect, useState } from "react";
import { trackGenerateLead } from "@/lib/analytics";
import {
  attributionFromFormData,
  persistLeadAttribution,
  readBrowserLeadAttribution,
  type LeadAttribution,
  UTM_KEYS,
} from "@/lib/utm";

type Status = "idle" | "sending" | "ok" | "error";

export const CONTACT_FORM_ID = "contact-form";

export function ContactForm({
  id = CONTACT_FORM_ID,
  submitLabel = "Start your AI Opportunity Map",
  successMessage = "Received. We will reply from the office — this is the start of an AI Opportunity Map.",
}: {
  id?: string;
  submitLabel?: string;
  successMessage?: string;
} = {}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [attribution, setAttribution] = useState<LeadAttribution>({});

  useEffect(() => {
    const next = readBrowserLeadAttribution();
    setAttribution(next);
    persistLeadAttribution(next);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    if (String(data.get("company_website") ?? "").trim()) {
      setStatus("ok");
      setMessage("Received. We will reply from the office.");
      form.reset();
      return;
    }

    setStatus("sending");
    setMessage("");

    const lead = attributionFromFormData(data, readBrowserLeadAttribution());

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          phone: data.get("phone"),
          broken: data.get("broken"),
          page: lead.page,
          utm_source: lead.utm_source,
          utm_medium: lead.utm_medium,
          utm_campaign: lead.utm_campaign,
          utm_term: lead.utm_term,
          utm_content: lead.utm_content,
        }),
      });

      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || "Could not send.");
      }

      setStatus("ok");
      setMessage(successMessage);
      form.reset();
      trackGenerateLead();
    } catch {
      setStatus("error");
      setMessage(
        "The form did not send. Call Sarah, or try again.",
      );
    }
  }

  return (
    <form className="form" id={id} onSubmit={onSubmit}>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>

      {UTM_KEYS.map((key) => (
        <input
          key={key}
          type="hidden"
          name={key}
          value={attribution[key] ?? ""}
          readOnly
        />
      ))}
      {attribution.page ? (
        <input type="hidden" name="page" value={attribution.page} readOnly />
      ) : null}

      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" required autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="phone">Phone</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" />
        <p className="field-hint">Optional. We will use it only to reply to your request.</p>
      </div>
      <div className="field">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" required autoComplete="organization" />
      </div>
      <div className="field">
        <label htmlFor="broken">What’s broken</label>
        <textarea
          id="broken"
          name="broken"
          required
          placeholder="Where money, time, or conversations leak. The analysis is paid; this form is how it starts."
        />
      </div>
      <button className="btn btn-solid" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending" : submitLabel}
      </button>
      {message ? (
        <p className={`form-status${status === "ok" ? " ok" : ""}`} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
