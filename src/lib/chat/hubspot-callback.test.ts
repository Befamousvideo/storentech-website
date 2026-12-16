import { afterEach, describe, expect, it, vi } from "vitest";

const TOKEN = "pat-test";
const ENV = { HUBSPOT_ACCESS_TOKEN: TOKEN };

type Handler = (url: string, init?: RequestInit) => Response;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function parseBody(init?: RequestInit) {
  if (!init?.body) return {};
  return JSON.parse(String(init.body)) as Record<string, unknown>;
}

describe("hubspot callback purge", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets st_created_by_callback only when creating a new contact", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.includes("/contacts/search") && method === "POST") {
        return json({ results: [] });
      }
      if (url.endsWith("/crm/v3/objects/contacts") && method === "POST") {
        const body = parseBody(init);
        const properties = body.properties as Record<string, string>;
        expect(properties.st_created_by_callback).toBe("true");
        expect(properties.st_callback_source).toBe("ask_a_question");
        return json({ id: "new-1" });
      }
      if (url.includes("/crm/v3/properties/notes") && method === "GET") {
        return json({ name: "st_callback_note" });
      }
      if (url.includes("/crm/v3/objects/notes") && method === "POST") {
        const properties = parseBody(init).properties as Record<string, string>;
        expect(properties.st_callback_note).toBe("ask_a_question");
        return json({ id: "note-1" });
      }
      throw new Error(`unexpected ${method} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const { upsertHubSpotCallbackLead } = await import("./hubspot-callback");
    const result = await upsertHubSpotCallbackLead(
      {
        name: "Ada Lovelace",
        email: "ada@example.com",
        phone: "7145550100",
        company: "Orange Machine",
        bestTime: "Tuesday",
        summary: "Visitor: hello",
        contactConsent: false,
        consentAt: "2026-01-01T00:00:00.000Z",
        consentTextVersion: "callback-consent-2026-12-v1",
      },
      ENV,
    );
    expect(result.ok).toBe(true);
  });

  it("does not set st_created_by_callback when patching an existing contact", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.includes("/contacts/search") && method === "POST") {
        return json({ results: [{ id: "existing-1" }] });
      }
      if (url.includes("/contacts/existing-1") && method === "PATCH") {
        const properties = parseBody(init).properties as Record<string, string>;
        expect(properties.st_created_by_callback).toBeUndefined();
        expect(properties.st_callback_source).toBe("ask_a_question");
        return json({ id: "existing-1" });
      }
      if (url.includes("/crm/v3/properties/notes") && method === "GET") {
        return json({ name: "st_callback_note" });
      }
      if (url.includes("/crm/v3/objects/notes") && method === "POST") {
        const properties = parseBody(init).properties as Record<string, string>;
        expect(properties.st_callback_note).toBe("ask_a_question");
        return json({ id: "note-1" });
      }
      throw new Error(`unexpected ${method} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const { upsertHubSpotCallbackLead } = await import("./hubspot-callback");
    const result = await upsertHubSpotCallbackLead(
      {
        name: "Ada Lovelace",
        email: "ada@example.com",
        phone: "7145550100",
        company: "Orange Machine",
        bestTime: "Tuesday",
        summary: "Visitor: hello",
        contactConsent: true,
      },
      ENV,
    );
    expect(result.ok).toBe(true);
  });

  it("pages past 100 results and archives only callback-created contacts with no other activity", async () => {
    const deletedContacts: string[] = [];
    const deletedNotes: string[] = [];
    const patched: string[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.includes("/contacts/search") && method === "POST") {
        const body = parseBody(init);
        if (!body.after) {
          return json({
            results: [
              {
                id: "ours-1",
                properties: {
                  st_callback_at: "2020-01-01T00:00:00.000Z",
                  st_created_by_callback: "true",
                  lifecyclestage: "lead",
                },
              },
            ],
            paging: { next: { after: "cursor-2" } },
          });
        }
        return json({
          results: [
            {
              id: "theirs-1",
              properties: {
                st_callback_at: "2020-01-01T00:00:00.000Z",
                st_created_by_callback: "false",
                lifecyclestage: "lead",
              },
            },
          ],
        });
      }
      if (url.includes("/associations/notes") && method === "GET") {
        if (url.includes("ours-1")) return json({ results: [{ id: "note-ours" }] });
        if (url.includes("theirs-1")) return json({ results: [{ id: "note-theirs" }, { id: "note-other" }] });
        return json({ results: [] });
      }
      if (url.includes("/associations/") && method === "GET") {
        return json({ results: [] });
      }
      if (url.includes("/objects/notes/") && method === "GET") {
        if (url.includes("note-other")) {
          return json({
            properties: {
              hs_note_body: "Ask a Question callback request. Please call about pricing.",
              st_callback_note: "",
            },
          });
        }
        return json({
          properties: {
            hs_note_body: "Ask a Question callback request.\nBest time: Tuesday",
            st_callback_note: "ask_a_question",
          },
        });
      }
      if (url.includes("/objects/notes/") && method === "DELETE") {
        deletedNotes.push(url);
        return new Response(null, { status: 204 });
      }
      if (url.includes("/objects/contacts/") && method === "PATCH") {
        patched.push(url);
        return json({ id: "ok" });
      }
      if (url.includes("/objects/contacts/") && method === "DELETE") {
        deletedContacts.push(url);
        return new Response(null, { status: 204 });
      }
      throw new Error(`unexpected ${method} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const { purgeExpiredHubSpotCallbackCopies } = await import("./hubspot-callback");
    const result = await purgeExpiredHubSpotCallbackCopies(ENV, 30);
    expect(result.skipped).toBe(false);
    expect(result.archived).toBe(1);
    expect(result.notesDeleted).toBe(2);
    expect(deletedNotes.some((url) => url.includes("note-other"))).toBe(false);
    expect(deletedContacts.some((url) => url.includes("ours-1"))).toBe(true);
    expect(deletedContacts.some((url) => url.includes("theirs-1"))).toBe(false);
    expect(patched.some((url) => url.includes("theirs-1"))).toBe(true);
    expect(fetchMock.mock.calls.some((call) => parseBody(call[1] as RequestInit).after === "cursor-2")).toBe(
      true,
    );
  });

  it("does not archive a non-callback contact on a privacy delete", async () => {
    const deletedContacts: string[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.includes("/contacts/search") && method === "POST") {
        return json({ results: [{ id: "prior-1" }] });
      }
      if (url.includes("/associations/") && method === "GET") {
        return json({ results: [] });
      }
      if (url.includes("/contacts/prior-1") && method === "GET") {
        return json({
          id: "prior-1",
          properties: { st_created_by_callback: "", lifecyclestage: "customer" },
        });
      }
      if (url.includes("/objects/contacts/") && method === "PATCH") {
        return json({ id: "prior-1" });
      }
      if (url.includes("/objects/contacts/") && method === "DELETE") {
        deletedContacts.push(url);
        return new Response(null, { status: 204 });
      }
      throw new Error(`unexpected ${method} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const { deleteHubSpotCallbackCopiesForEmail } = await import("./hubspot-callback");
    const result = await deleteHubSpotCallbackCopiesForEmail("ada@example.com", ENV);
    expect(result.archived).toBe(false);
    expect(deletedContacts).toEqual([]);
  });
});
