export const CALLBACK_NOTIFY_EMAIL = "vincent@storentech.com";

export const CALLBACK_FIELD_CAPS = {
  name: 200,
  email: 200,
  phone: 40,
  company: 200,
  bestTime: 200,
  summary: 2000,
} as const;

export type CallbackLead = {
  name: string;
  email: string;
  phone: string;
  company: string;
  bestTime: string;
  summary: string;
  contactConsent: boolean;
  consentAt?: string;
  consentTextVersion?: string;
};

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) return true;
  return digits.length === 10;
}

export function parseCallbackLead(body: unknown):
  | { ok: true; lead: CallbackLead; honeypot: boolean }
  | { ok: false; error: string } {
  const record =
    body !== null && typeof body === "object"
      ? (body as Record<string, unknown>)
      : null;
  if (!record) return { ok: false, error: "Invalid JSON." };

  const honeypot = Boolean(asString(record.company_website));
  const name = asString(record.name);
  const email = asString(record.email);
  const phone = asString(record.phone);
  const company = asString(record.company);
  const bestTime = asString(record.bestTime ?? record.best_time);
  const summary = asString(record.conversationSummary ?? record.summary);
  const contactConsent =
    record.contactConsent === true ||
    record.contactConsent === "yes" ||
    record.contactConsent === "true" ||
    record.contactConsent === "on";

  if (!name || !email || !phone || !company || !bestTime) {
    return { ok: false, error: "Name, phone, email, company, and a good time are required." };
  }
  if (!isEmail(email)) return { ok: false, error: "Enter a valid email." };
  if (!isPhone(phone)) return { ok: false, error: "Enter a valid phone number." };
  if (name.length > CALLBACK_FIELD_CAPS.name) return { ok: false, error: "A field is too long." };
  if (email.length > CALLBACK_FIELD_CAPS.email) return { ok: false, error: "A field is too long." };
  if (phone.length > CALLBACK_FIELD_CAPS.phone) return { ok: false, error: "A field is too long." };
  if (company.length > CALLBACK_FIELD_CAPS.company) {
    return { ok: false, error: "A field is too long." };
  }
  if (bestTime.length > CALLBACK_FIELD_CAPS.bestTime) {
    return { ok: false, error: "A field is too long." };
  }
  if (summary.length > CALLBACK_FIELD_CAPS.summary) {
    return { ok: false, error: "A field is too long." };
  }

  return {
    ok: true,
    honeypot,
    lead: { name, email, phone, company, bestTime, summary, contactConsent },
  };
}

export function callbackNoteBody(lead: CallbackLead) {
  const summary = lead.summary || "(no chat summary)";
  const consentLine = [
    "Consent to calls/texts:",
    lead.contactConsent ? "yes" : "no",
    lead.consentAt ?? "",
    lead.consentTextVersion ?? "",
  ]
    .filter(Boolean)
    .join(", ");
  return [
    "Ask a Question callback request.",
    `Best time: ${lead.bestTime}`,
    `Company: ${lead.company}`,
    consentLine,
    "Chat context:",
    summary,
  ].join("\n");
}

export function splitName(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  const firstname = parts[0] ?? name;
  const lastname = parts.slice(1).join(" ");
  return { firstname, lastname };
}
