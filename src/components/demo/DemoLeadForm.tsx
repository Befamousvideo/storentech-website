"use client";

import { FormEvent, useState } from "react";
import { trackGenerateLead } from "@/lib/analytics";
import {
  DEMO_CALLBACK_INTRO,
  DEMO_CALLBACK_LABEL,
  DEMO_CALLBACK_WHEN_LABEL,
  DEMO_FORM_INTRO,
  DEMO_FORM_LABEL,
  DEMO_FORM_NOTE_LABEL,
  DEMO_LEAD_ERROR,
  DEMO_LEAD_OK,
  DEMO_LEAD_SENDING,
} from "@/lib/demo/copy";
import type { DemoProspect } from "@/lib/demo/prospects";

type Mode = "callback" | "form";
type Status = "idle" | "sending" | "ok" | "error";

export function DemoLeadForm({
  prospect,
  mode,
}: {
  prospect: DemoProspect;
  mode: Mode;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const isCallback = mode === "callback";
  const prefix = `demo-${mode}-${prospect.slug}`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    if (String(data.get("company_website") ?? "").trim()) {
      setStatus("ok");
      setMessage(DEMO_LEAD_OK);
      form.reset();
      return;
    }

    setStatus("sending");
    setMessage("");

    const note = String(data.get("note") ?? "").trim();
    const broken = isCallback
      ? `Ask Vincent to call from /for/${prospect.slug}. When: ${note}`
      : note;

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: prospect.company,
          broken,
          page: `/for/${prospect.slug}`,
        }),
      });
      const payload = (await response.json()) as { ok?: boolean };
      if (!response.ok || !payload.ok) {
        throw new Error("send failed");
      }
      setStatus("ok");
      setMessage(DEMO_LEAD_OK);
      form.reset();
      trackGenerateLead();
    } catch {
      setStatus("error");
      setMessage(DEMO_LEAD_ERROR);
    }
  }

  return (
    <form className="form postcard-demo-lead" onSubmit={onSubmit}>
      <p className="postcard-demo-cta-intro">
        {isCallback ? DEMO_CALLBACK_INTRO : DEMO_FORM_INTRO}
      </p>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor={`${prefix}-website`}>Company website</label>
        <input
          id={`${prefix}-website`}
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="field">
        <label htmlFor={`${prefix}-name`}>Name</label>
        <input
          id={`${prefix}-name`}
          name="name"
          required
          autoComplete="name"
        />
      </div>
      <div className="field">
        <label htmlFor={`${prefix}-email`}>Email</label>
        <input
          id={`${prefix}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
        />
      </div>
      <div className="field">
        <label htmlFor={`${prefix}-note`}>
          {isCallback ? DEMO_CALLBACK_WHEN_LABEL : DEMO_FORM_NOTE_LABEL}
        </label>
        <textarea id={`${prefix}-note`} name="note" required />
      </div>
      <button
        className="btn btn-solid"
        type="submit"
        disabled={status === "sending"}
      >
        {status === "sending"
          ? DEMO_LEAD_SENDING
          : isCallback
            ? DEMO_CALLBACK_LABEL
            : DEMO_FORM_LABEL}
      </button>
      {message ? (
        <p
          className={`form-status${status === "ok" ? " ok" : ""}`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
