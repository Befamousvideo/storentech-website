import "server-only";
import type { DemoProspect } from "@/lib/demo/prospects";

const HUBSPOT_API = "https://api.hubapi.com";
const NOTE_TO_COMPANY = 190;
const NOTE_TO_CONTACT = 202;

export type DemoPlayRecordResult = {
  recorded: boolean;
  reason: "skipped" | "matched" | "unmatched" | "error";
};

type EnvMap = Record<string, string | undefined>;

function hubspotToken(env: EnvMap = process.env) {
  return env.HUBSPOT_DEMO_TOKEN?.trim() || "";
}

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function searchBySlug(
  object: "companies" | "contacts",
  slug: string,
  token: string,
) {
  const response = await fetch(`${HUBSPOT_API}/crm/v3/objects/${object}/search`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      filterGroups: [
        {
          filters: [
            {
              propertyName: "st_demo_slug",
              operator: "EQ",
              value: slug,
            },
          ],
        },
      ],
      limit: 1,
    }),
  });
  if (!response.ok) return null;
  const body = (await response.json()) as { results?: Array<{ id?: string }> };
  return body.results?.[0]?.id ?? null;
}

async function searchCompanyByName(name: string, token: string) {
  const response = await fetch(`${HUBSPOT_API}/crm/v3/objects/companies/search`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      filterGroups: [
        {
          filters: [
            {
              propertyName: "name",
              operator: "EQ",
              value: name,
            },
          ],
        },
      ],
      limit: 1,
    }),
  });
  if (!response.ok) return null;
  const body = (await response.json()) as { results?: Array<{ id?: string }> };
  return body.results?.[0]?.id ?? null;
}

async function createNote(input: {
  token: string;
  body: string;
  companyId?: string | null;
  contactId?: string | null;
}) {
  const associations = [];
  if (input.companyId) {
    associations.push({
      to: { id: input.companyId },
      types: [
        {
          associationCategory: "HUBSPOT_DEFINED",
          associationTypeId: NOTE_TO_COMPANY,
        },
      ],
    });
  }
  if (input.contactId) {
    associations.push({
      to: { id: input.contactId },
      types: [
        {
          associationCategory: "HUBSPOT_DEFINED",
          associationTypeId: NOTE_TO_CONTACT,
        },
      ],
    });
  }

  const response = await fetch(`${HUBSPOT_API}/crm/v3/objects/notes`, {
    method: "POST",
    headers: authHeaders(input.token),
    body: JSON.stringify({
      properties: {
        hs_timestamp: Date.now().toString(),
        hs_note_body: input.body,
      },
      associations,
    }),
  });
  return response.ok;
}

/**
 * Record a postcard demo play on the HubSpot company or contact matched by
 * slug (`st_demo_slug`) or company name. No-op without HUBSPOT_DEMO_TOKEN.
 * Never logs the token.
 */
export async function recordDemoPlayOnHubSpot(
  prospect: DemoProspect,
  env: EnvMap = process.env,
): Promise<DemoPlayRecordResult> {
  const token = hubspotToken(env);
  if (!token) return { recorded: false, reason: "skipped" };

  try {
    const companyId =
      (await searchBySlug("companies", prospect.slug, token)) ||
      (await searchCompanyByName(prospect.company, token));
    const contactId = companyId
      ? null
      : await searchBySlug("contacts", prospect.slug, token);

    if (!companyId && !contactId) {
      return { recorded: false, reason: "unmatched" };
    }

    const ok = await createNote({
      token,
      body: `Postcard voice demo played for ${prospect.company} (/${prospect.slug}).`,
      companyId,
      contactId,
    });
    return ok
      ? { recorded: true, reason: "matched" }
      : { recorded: false, reason: "error" };
  } catch {
    return { recorded: false, reason: "error" };
  }
}
