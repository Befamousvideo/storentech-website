import "server-only";

import {
  callbackNoteBody,
  splitName,
  type CallbackLead,
} from "@/lib/chat/callback-lead";

const HUBSPOT_API = "https://api.hubapi.com";
const NOTE_TO_CONTACT = 202;
const CALLBACK_NOTE_PROPERTY = "st_callback_note";
const CALLBACK_NOTE_VALUE = "ask_a_question";
const CALLBACK_SOURCE = "ask_a_question";
const PROTECTED_STAGES = new Set([
  "customer",
  "opportunity",
  "salesqualifiedlead",
  "evangelist",
]);
const OTHER_ASSOCIATIONS = [
  "deals",
  "emails",
  "meetings",
  "calls",
  "tasks",
  "tickets",
] as const;
const CALLBACK_CLEAR_PROPERTIES = [
  "st_callback_source",
  "st_callback_at",
  "st_call_text_consent",
  "st_consent_timestamp",
  "st_consent_text_version",
] as const;

type HubSpotResult = {
  ok: boolean;
  skipped: boolean;
  noteOk: boolean;
};

type ContactRow = {
  id?: string;
  properties?: {
    email?: string;
    st_callback_at?: string;
    createdate?: string;
    lifecyclestage?: string;
    st_created_by_callback?: string;
    st_callback_source?: string;
  };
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

async function getContact(token: string, id: string) {
  const properties = [
    "email",
    "st_callback_at",
    "createdate",
    "lifecyclestage",
    "st_created_by_callback",
    "st_callback_source",
  ].join(",");
  const response = await hubspotFetch(
    `/crm/v3/objects/contacts/${id}?properties=${properties}`,
    token,
    { method: "GET" },
  );
  if (!response.ok) return null;
  return (await response.json()) as ContactRow;
}

function contactProperties(
  lead: CallbackLead,
  extras: boolean,
  createdByCallback: boolean,
) {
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
    st_callback_source: CALLBACK_SOURCE,
    st_callback_at: lead.consentAt ?? new Date().toISOString(),
    ...(createdByCallback ? { st_created_by_callback: "true" } : {}),
  };
}

async function upsertContact(token: string, lead: CallbackLead) {
  const existing = await findContactId(token, lead.email);
  const createdByCallback = !existing;
  for (const extras of [true, false]) {
    const properties = contactProperties(lead, extras, createdByCallback && extras);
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

async function listAssociationIds(
  token: string,
  contactId: string,
  toType: string,
) {
  const ids: string[] = [];
  let after: string | undefined;
  for (;;) {
    const qs = after ? `?after=${encodeURIComponent(after)}` : "";
    const response = await hubspotFetch(
      `/crm/v3/objects/contacts/${contactId}/associations/${toType}${qs}`,
      token,
      { method: "GET" },
    );
    if (!response.ok) break;
    const payload = (await response.json()) as {
      results?: Array<{ id?: string; toObjectId?: string }>;
      paging?: { next?: { after?: string } };
    };
    for (const row of payload.results ?? []) {
      const id = row.id ?? row.toObjectId;
      if (id) ids.push(String(id));
    }
    after = payload.paging?.next?.after;
    if (!after) break;
  }
  return ids;
}

async function deleteCallbackNotes(token: string, contactId: string) {
  const noteIds = await listAssociationIds(token, contactId, "notes");
  let deleted = 0;
  let remaining = 0;
  for (const id of noteIds) {
    const note = await hubspotFetch(
      `/crm/v3/objects/notes/${id}?properties=${CALLBACK_NOTE_PROPERTY},hs_note_body`,
      token,
      { method: "GET" },
    );
    if (!note.ok) {
      remaining += 1;
      continue;
    }
    const payload = (await note.json()) as {
      properties?: { hs_note_body?: string; st_callback_note?: string };
    };
    const marked =
      payload.properties?.st_callback_note === CALLBACK_NOTE_VALUE;
    if (marked) {
      const gone = await hubspotFetch(`/crm/v3/objects/notes/${id}`, token, {
        method: "DELETE",
      });
      if (gone.ok) deleted += 1;
      else remaining += 1;
    } else {
      remaining += 1;
    }
  }
  return { deleted, remaining };
}

async function hasOtherAssociations(token: string, contactId: string) {
  for (const type of OTHER_ASSOCIATIONS) {
    const ids = await listAssociationIds(token, contactId, type);
    if (ids.length > 0) return true;
  }
  return false;
}

async function clearCallbackProperties(token: string, contactId: string) {
  const properties: Record<string, string> = {};
  for (const name of CALLBACK_CLEAR_PROPERTIES) properties[name] = "";
  const response = await hubspotFetch(
    `/crm/v3/objects/contacts/${contactId}`,
    token,
    { method: "PATCH", body: JSON.stringify({ properties }) },
  );
  return response.ok;
}

function createdByCallback(contact: ContactRow) {
  return contact.properties?.st_created_by_callback === "true";
}

async function stripCallbackDataFromContact(token: string, contact: ContactRow) {
  const id = contact.id;
  if (!id) {
    return { archived: false, notesDeleted: 0, propertiesCleared: false };
  }
  const notes = await deleteCallbackNotes(token, id);
  const propertiesCleared = await clearCallbackProperties(token, id);
  const protectedStage = PROTECTED_STAGES.has(
    (contact.properties?.lifecyclestage ?? "").toLowerCase(),
  );
  const other = await hasOtherAssociations(token, id);
  const canArchive =
    createdByCallback(contact) &&
    notes.remaining === 0 &&
    !other &&
    !protectedStage;
  if (canArchive) {
    const archived = await hubspotFetch(`/crm/v3/objects/contacts/${id}`, token, {
      method: "DELETE",
    });
    return {
      archived: archived.ok,
      notesDeleted: notes.deleted,
      propertiesCleared,
    };
  }
  return {
    archived: false,
    notesDeleted: notes.deleted,
    propertiesCleared,
  };
}

async function searchAllCallbackContacts(token: string) {
  const rows: ContactRow[] = [];
  let after: string | undefined;
  for (;;) {
    const body: Record<string, unknown> = {
      filterGroups: [
        {
          filters: [
            {
              propertyName: "st_callback_source",
              operator: "EQ",
              value: CALLBACK_SOURCE,
            },
          ],
        },
      ],
      properties: [
        "email",
        "st_callback_at",
        "createdate",
        "lifecyclestage",
        "st_created_by_callback",
        "st_callback_source",
      ],
      limit: 100,
    };
    if (after) body.after = after;
    const response = await hubspotFetch("/crm/v3/objects/contacts/search", token, {
      method: "POST",
      body: JSON.stringify(body),
    });
    if (!response.ok) return { ok: false as const, rows };
    const payload = (await response.json()) as {
      results?: ContactRow[];
      paging?: { next?: { after?: string } };
    };
    rows.push(...(payload.results ?? []));
    after = payload.paging?.next?.after;
    if (!after) break;
  }
  return { ok: true as const, rows };
}

export async function purgeExpiredHubSpotCallbackCopies(
  env: Record<string, string | undefined> = process.env,
  retentionDays = 365,
) {
  const token = tokenFrom(env);
  if (!token) return { skipped: true as const, deleted: 0, archived: 0, notesDeleted: 0, propertiesCleared: 0, reason: "no_token" };
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  try {
    const search = await searchAllCallbackContacts(token);
    if (!search.ok) {
      return {
        skipped: true as const,
        deleted: 0,
        archived: 0,
        notesDeleted: 0,
        propertiesCleared: 0,
        reason: "search_fail",
      };
    }
    let archived = 0;
    let notesDeleted = 0;
    let propertiesCleared = 0;
    for (const row of search.rows) {
      if (!row.id) continue;
      const stamp = Date.parse(row.properties?.st_callback_at || row.properties?.createdate || "");
      if (!Number.isFinite(stamp) || stamp > cutoff) continue;
      const result = await stripCallbackDataFromContact(token, row);
      notesDeleted += result.notesDeleted;
      if (result.propertiesCleared) propertiesCleared += 1;
      if (result.archived) archived += 1;
    }
    return {
      skipped: false as const,
      deleted: archived,
      archived,
      notesDeleted,
      propertiesCleared,
      marker: CALLBACK_NOTE_VALUE,
    };
  } catch {
    return {
      skipped: true as const,
      deleted: 0,
      archived: 0,
      notesDeleted: 0,
      propertiesCleared: 0,
      reason: "query_fail",
    };
  }
}

export async function deleteHubSpotCallbackCopiesForEmail(
  email: string,
  env: Record<string, string | undefined> = process.env,
) {
  const token = tokenFrom(env);
  if (!token) return { deleted: false as const, archived: false, notesDeleted: 0, reason: "no_token" };
  const id = await findContactId(token, email);
  if (!id) return { deleted: false as const, archived: false, notesDeleted: 0, reason: "not_found" };
  const contact = (await getContact(token, id)) ?? { id };
  const result = await stripCallbackDataFromContact(token, contact);
  return {
    deleted: result.archived,
    archived: result.archived,
    notesDeleted: result.notesDeleted,
    propertiesCleared: result.propertiesCleared,
    id,
  };
}

async function ensureCallbackNoteProperty(token: string) {
  const existing = await hubspotFetch(
    `/crm/v3/properties/notes/${CALLBACK_NOTE_PROPERTY}`,
    token,
    { method: "GET" },
  );
  if (existing.ok) return true;
  const created = await hubspotFetch("/crm/v3/properties/notes", token, {
    method: "POST",
    body: JSON.stringify({
      name: CALLBACK_NOTE_PROPERTY,
      label: "StorenTech callback note",
      type: "string",
      fieldType: "text",
      groupName: "noteinformation",
      hidden: true,
    }),
  });
  return created.ok || created.status === 409;
}

async function addNote(token: string, contactId: string, lead: CallbackLead) {
  await ensureCallbackNoteProperty(token);
  const response = await hubspotFetch("/crm/v3/objects/notes", token, {
    method: "POST",
    body: JSON.stringify({
      properties: {
        hs_timestamp: Date.now().toString(),
        hs_note_body: callbackNoteBody(lead),
        [CALLBACK_NOTE_PROPERTY]: CALLBACK_NOTE_VALUE,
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
