import "server-only";

import {
  callbackNoteBody,
  splitName,
  type CallbackLead,
} from "@/lib/chat/callback-lead";

const HUBSPOT_API = "https://api.hubapi.com";
const NOTE_TO_CONTACT = 202;

type HubSpotResult = {
  ok: boolean;
  skipped: boolean;
  noteOk: boolean;
};

function tokenFrom(env: Record<string, string | undefined>) {
  return env.HUBSPOT_ACCESS_TOKEN?.trim() ?? "";
}

async function hubspotFetch(
  path: string,
  token: string,
  init: RequestInit,
) {
  return fetch(`${HUBSPOT_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

async function findContactId(token: string, email: string) {
  const response = await hubspotFetch("/crm/v3/objects/contacts/search", token, {
    method: "POST",
    body: JSON.stringify({
      filterGroups: [
        {
          filters: [{ propertyName: "email", operator: "EQ", value: email }],
        },
      ],
      limit: 1,
    }),
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as { results?: Array<{ id?: string }> };
  return payload.results?.[0]?.id ?? null;
}

function contactProperties(lead: CallbackLead, extras: boolean) {
  const { firstname, lastname } = splitName(lead.name);
  const base: Record<string, string> = {
    email: lead.email,
    firstname,
    lastname,
    phone: lead.phone,
    company: lead.company,
  };
  if (!extras) return base;
  return {
    ...base,
    st_call_text_consent: lead.contactConsent ? "true" : "false",
    st_consent_timestamp: lead.consentAt ?? "",
    st_consent_text_version: lead.consentTextVersion ?? "",
    st_callback_source: "ask_a_question",
    st_callback_at: lead.consentAt ?? new Date().toISOString(),
  };
}

async function upsertContact(token: string, lead: CallbackLead) {
  const existing = await findContactId(token, lead.email);
  for (const extras of [true, false]) {
    const properties = contactProperties(lead, extras);
    if (existing) {
      const response = await hubspotFetch(
        `/crm/v3/objects/contacts/${existing}`,
        token,
        { method: "PATCH", body: JSON.stringify({ properties }) },
      );
      if (response.ok) return existing;
      continue;
    }
    const created = await hubspotFetch("/crm/v3/objects/contacts", token, {
      method: "POST",
      body: JSON.stringify({ properties }),
    });
    if (!created.ok) continue;
    const payload = (await created.json()) as { id?: string };
    if (payload.id) return payload.id;
  }
  return null;
}

const CALLBACK_NOTE_MARKER = "Ask a Question callback request.";

export async function purgeExpiredHubSpotCallbackCopies(
  env: Record<string, string | undefined> = process.env,
  retentionDays = 365,
) {
  const token = tokenFrom(env);
  if (!token) return { skipped: true as const, deleted: 0, reason: "no_token" };
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  try {
    const response = await hubspotFetch("/crm/v3/objects/contacts/search", token, {
      method: "POST",
      body: JSON.stringify({
        filterGroups: [
          {
            filters: [
              {
                propertyName: "st_callback_source",
                operator: "EQ",
                value: "ask_a_question",
              },
            ],
          },
        ],
        properties: ["email", "st_callback_at", "createdate", "lifecyclestage"],
        limit: 100,
      }),
    });
    if (!response.ok) return { skipped: true as const, deleted: 0, reason: "search_fail" };
    const payload = (await response.json()) as {
      results?: Array<{
        id?: string;
        properties?: { st_callback_at?: string; createdate?: string; lifecyclestage?: string };
      }>;
    };
    let deleted = 0;
    for (const row of payload.results ?? []) {
      if (!row.id) continue;
      if (row.properties?.lifecyclestage === "customer") continue;
      const stamp = Date.parse(row.properties?.st_callback_at || row.properties?.createdate || "");
      if (!Number.isFinite(stamp) || stamp > cutoff) continue;
      const archived = await hubspotFetch(`/crm/v3/objects/contacts/${row.id}`, token, {
        method: "DELETE",
      });
      if (archived.ok) deleted += 1;
    }
    return { skipped: false as const, deleted, marker: CALLBACK_NOTE_MARKER };
  } catch {
    return { skipped: true as const, deleted: 0, reason: "query_fail" };
  }
}

export async function deleteHubSpotCallbackCopiesForEmail(
  email: string,
  env: Record<string, string | undefined> = process.env,
) {
  const token = tokenFrom(env);
  if (!token) return { deleted: false as const, reason: "no_token" };
  const id = await findContactId(token, email);
  if (!id) return { deleted: false as const, reason: "not_found" };
  const archived = await hubspotFetch(`/crm/v3/objects/contacts/${id}`, token, {
    method: "DELETE",
  });
  return { deleted: archived.ok, id };
}

async function addNote(token: string, contactId: string, lead: CallbackLead) {
  const response = await hubspotFetch("/crm/v3/objects/notes", token, {
    method: "POST",
    body: JSON.stringify({
      properties: {
        hs_timestamp: Date.now().toString(),
        hs_note_body: callbackNoteBody(lead),
      },
      associations: [
        {
          to: { id: contactId },
          types: [
            {
              associationCategory: "HUBSPOT_DEFINED",
              associationTypeId: NOTE_TO_CONTACT,
            },
          ],
        },
      ],
    }),
  });
  return response.ok;
}

export async function upsertHubSpotCallbackLead(
  lead: CallbackLead,
  env: Record<string, string | undefined> = process.env,
): Promise<HubSpotResult> {
  const token = tokenFrom(env);
  if (!token) {
    return { ok: false, skipped: true, noteOk: false };
  }
  try {
    const contactId = await upsertContact(token, lead);
    if (!contactId) {
      return { ok: false, skipped: false, noteOk: false };
    }
    const noteOk = await addNote(token, contactId, lead);
    return { ok: true, skipped: false, noteOk };
  } catch {
    return { ok: false, skipped: false, noteOk: false };
  }
}
