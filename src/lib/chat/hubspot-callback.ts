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

async function upsertContact(token: string, lead: CallbackLead) {
  const { firstname, lastname } = splitName(lead.name);
  const properties = {
    email: lead.email,
    firstname,
    lastname,
    phone: lead.phone,
    company: lead.company,
  };
  const existing = await findContactId(token, lead.email);
  if (existing) {
    const response = await hubspotFetch(
      `/crm/v3/objects/contacts/${existing}`,
      token,
      { method: "PATCH", body: JSON.stringify({ properties }) },
    );
    if (!response.ok) return null;
    return existing;
  }
  const created = await hubspotFetch("/crm/v3/objects/contacts", token, {
    method: "POST",
    body: JSON.stringify({ properties }),
  });
  if (!created.ok) return null;
  const payload = (await created.json()) as { id?: string };
  return payload.id ?? null;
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
