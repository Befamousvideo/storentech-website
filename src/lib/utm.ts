export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

export const LEAD_ATTRIBUTION_STORAGE_KEY = "st_lead_attribution";
export const UTM_VALUE_MAX_LENGTH = 200;

export type LeadAttribution = UtmParams & {
  page?: string;
};

function clip(value: string) {
  return value.trim().slice(0, UTM_VALUE_MAX_LENGTH);
}

export function readUtmFromSearchParams(
  search: URLSearchParams | string,
): UtmParams {
  const params =
    typeof search === "string" ? new URLSearchParams(search) : search;
  const values: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value?.trim()) values[key] = clip(value);
  }
  return values;
}

export function withUtmQuery(path: string, utm: UtmParams) {
  return withUtmHref(path, utm);
}

export function withUtmHref(href: string, utm: UtmParams) {
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith("[")) return trimmed;
  try {
    const absolute = trimmed.startsWith("/") || trimmed.startsWith("#");
    const url = absolute
      ? new URL(trimmed, "https://www.storentechai.com")
      : new URL(trimmed);
    for (const key of UTM_KEYS) {
      const value = utm[key];
      if (value) url.searchParams.set(key, value);
    }
    if (trimmed.startsWith("#")) {
      return `${url.search}${url.hash}`;
    }
    if (trimmed.startsWith("/")) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
    return url.toString();
  } catch {
    return trimmed;
  }
}

export function sanitizeLeadAttribution(
  value: unknown,
): LeadAttribution {
  if (!value || typeof value !== "object") return {};
  const record = value as Record<string, unknown>;
  const next: LeadAttribution = {};
  for (const key of UTM_KEYS) {
    const raw = record[key];
    if (typeof raw === "string" && raw.trim()) next[key] = clip(raw);
  }
  if (typeof record.page === "string" && record.page.trim()) {
    next.page = clip(record.page);
  }
  return next;
}

export function persistLeadAttribution(value: LeadAttribution) {
  if (typeof window === "undefined") return;
  const next = {
    ...readPersistedLeadAttribution(),
    ...sanitizeLeadAttribution(value),
  };
  try {
    window.sessionStorage.setItem(
      LEAD_ATTRIBUTION_STORAGE_KEY,
      JSON.stringify(next),
    );
  } catch {
    // Ignore blocked storage.
  }
}

export function readPersistedLeadAttribution(): LeadAttribution {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(LEAD_ATTRIBUTION_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeLeadAttribution(JSON.parse(raw) as unknown);
  } catch {
    return {};
  }
}

export function readBrowserLeadAttribution(): LeadAttribution {
  const persisted = readPersistedLeadAttribution();
  if (typeof window === "undefined") return persisted;
  const fromUrl = readUtmFromSearchParams(window.location.search);
  return { ...persisted, ...fromUrl };
}

export function attributionFromFormData(
  data: FormData,
  fallback: LeadAttribution = {},
): LeadAttribution {
  const fromForm: LeadAttribution = {};
  for (const key of UTM_KEYS) {
    const value = data.get(key);
    if (typeof value === "string" && value.trim()) {
      fromForm[key] = clip(value);
    }
  }
  const page = data.get("page");
  if (typeof page === "string" && page.trim()) {
    fromForm.page = clip(page);
  }
  return { ...fallback, ...fromForm };
}

export function pickUtm(attribution: LeadAttribution): UtmParams {
  const utm: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = attribution[key];
    if (value) utm[key] = value;
  }
  return utm;
}
