import {
  isCallbackConfirmation,
  isCallbackInvite,
  REQUEST_CALLBACK_MARKDOWN,
} from "@/lib/chat/callback";
import {
  DEFAULT_CLOSING,
  upgradeBareClosing,
} from "@/lib/chat/closing";
import { BOOKING_CTA_HREF } from "@/lib/site";

export const BOOK_A_CALL_LINE = DEFAULT_CLOSING;

const INTERVIEW_OR_BOOK_RE =
  /Use\s+[“"'']?Start(?: an)? AI Opportunity Map interview[”"'']?\s+or\s+[“"'']?Book a call[”"'']?\.?/gi;

const INTERVIEW_CTA_RE = /Start(?: an)? AI Opportunity Map interview/i;

const BOOKING_TOKEN = "⟦BOOKING_HREF⟧";

const SITE_HOST_URL_RE = /https?:\/\/(?:www\.)?storentechai\.com(?:\/[^\s]*)?/gi;

const INDUSTRY_PATH_RE =
  /\/(?:restaurants|contractors|law|for)(?:\/[A-Za-z0-9._-]*)?/gi;

const BARE_SITE_PATH_RE =
  /(^|[\s,;:('"“])(\/[A-Za-z][A-Za-z0-9_-]*(?:\/[A-Za-z0-9._-]+)*)/g;

export function rewriteVisitorCtas(text: string): string {
  let next = text.replace(INTERVIEW_OR_BOOK_RE, BOOK_A_CALL_LINE);
  next = next.replace(/Start(?: an)? AI Opportunity Map interview/gi, "Book a call");
  next = next.replace(/\bUse\s+[“"'']?Book a call[”"'']?\.?/gi, BOOK_A_CALL_LINE);
  next = next.replace(/Book a call(?:\s+or\s+Book a call)+/gi, "Book a call");
  next = next.replace(/(?:Book a call\.\s*){2,}/gi, `${BOOK_A_CALL_LINE} `);
  return next.replace(/[ \t]{2,}/g, " ").replace(/\s+\./g, ".").trim();
}

export function stripSiteUrlPaths(text: string): string {
  let next = text.split(BOOKING_CTA_HREF).join(BOOKING_TOKEN);
  next = next.split(REQUEST_CALLBACK_MARKDOWN).join("⟦CALLBACK⟧");
  next = next.replace(SITE_HOST_URL_RE, "");
  next = next.replace(
    /plus industry pages like(?:\s+\/[A-Za-z][\w/-]*)(?:\s+and\s+\/[A-Za-z][\w/-]*)?/gi,
    "",
  );
  next = next.replace(
    /\bSee\s+\/[A-Za-z][\w/-]*(?:\s+and\s+\/[A-Za-z][\w/-]*)?\.?/gi,
    "",
  );
  next = next.replace(INDUSTRY_PATH_RE, "");
  next = next.replace(BARE_SITE_PATH_RE, "$1");
  next = next.replace(/plus industry pages like\s*/gi, "");
  next = next.replace(/\bindustry pages\b/gi, "");
  next = next.replace(/\bSee\s+\./g, "");
  next = next.replace(/\(\s*\)/g, "");
  next = next.replace(/,\s*,/g, ",");
  next = next.replace(/,\s*\./g, ".");
  next = next.replace(/[ \t]{2,}/g, " ");
  next = next.replace(/\s+\./g, ".");
  next = next.replace(/\.\s*\./g, ".");
  next = next.split(BOOKING_TOKEN).join(BOOKING_CTA_HREF);
  return next.split("⟦CALLBACK⟧").join(REQUEST_CALLBACK_MARKDOWN).trim();
}

export function hasSiteUrlPath(text: string): boolean {
  const withoutBooking = text
    .split(BOOKING_CTA_HREF)
    .join("")
    .split(REQUEST_CALLBACK_MARKDOWN)
    .join("");
  if (SITE_HOST_URL_RE.test(withoutBooking)) return true;
  SITE_HOST_URL_RE.lastIndex = 0;
  if (INDUSTRY_PATH_RE.test(withoutBooking)) return true;
  INDUSTRY_PATH_RE.lastIndex = 0;
  const found = BARE_SITE_PATH_RE.test(withoutBooking);
  BARE_SITE_PATH_RE.lastIndex = 0;
  return found;
}

/** “your shop” is for manufacturers only. */
export function rewriteShopWording(text: string, question = "") {
  if (/\b(?:mfg|manufactur|machine shop)\b/i.test(question)) return text;
  let next = text
    .replace(/\bwalk through your shop\b/gi, "walk through your business")
    .replace(/\brank those leaks for your shop\b/gi, "rank those leaks for your business")
    .replace(/\bfor your shop\b/gi, "for your business")
    .replace(/\bin your shop\b/gi, "in your business")
    .replace(/\bA shop that size\b/g, "A team that size")
    .replace(/\bshops your size\b/gi, "teams your size")
    .replace(/\bCRE shop\b/gi, "CRE firm")
    .replace(/\bHVAC shops\b/gi, "HVAC companies")
    .replace(/\bFor a shop like yours\b/gi, "For a team like yours")
    .replace(/\bRetail shops\b/g, "Retail stores")
    .replace(/\bA retail shop\b/gi, "A retail store")
    .replace(/\bretail shop\b/gi, "retail store")
    .replace(/\bretail shops\b/gi, "retail stores")
    .replace(/\b(\d+)[- ]attorneys?\s+shops?\b/gi, "$1-attorney firm")
    .replace(/\bfour-attorney shop\b/gi, "four-attorney firm")
    .replace(/\battorney shops?\b/gi, "attorney firm")
    .replace(/\blaw shops?\b/gi, "law firm")
    .replace(/\b(dental|CPA|accounting|medical|legal)\s+shops?\b/gi, "$1 practice");
  if (/\bfirm\b/i.test(question)) {
    next = next.replace(/\bshops?\b/gi, (match) => (match.toLowerCase() === "shops" ? "firms" : "firm"));
  } else if (/\bpractice\b/i.test(question)) {
    next = next.replace(/\bshops?\b/gi, (match) =>
      match.toLowerCase() === "shops" ? "practices" : "practice",
    );
  }
  return next;
}

export function stripVisitorLeaks(
  text: string,
  closingSeed = "",
  usedClosings: readonly string[] = [],
): string {
  let next = rewriteVisitorCtas(text);
  next = stripSiteUrlPaths(next);
  next = next.replace(/^\s*source\s*:.*$/gim, "");
  next = next.replace(/^\s*citation\s*:.*$/gim, "");
  next = next.replace(/\bsources?\s*:[^.?!]*/gi, "");
  next = next.replace(/\bcitations?\s*:[^.?!]*/gi, "");
  next = next.replace(/\b(?:knowledge|entry)[ -]?version\s*[:=]?\s*[\w.-]+/gi, "");
  next = next.replace(/\b\d{4}-\d{2}-\d{2}(?:\.preview(?:\.[a-z0-9]+)*)+/gi, "");
  next = next.replace(/\b(?:NVIDIA\s+)?DGX(?:\s+Spark)?s?\b/gi, "private local hardware");
  next = next.replace(/\bFAQs?\b/g, "questions");
  next = next.replace(/\bOpp\b/g, "Opportunity");
  next = next.replace(/\bROIA\b/g, "AI Opportunity Map");
  next = next.replace(
    /,?\s*(?:or\s+)?(?:\$1,000\s+)?when (?:the operation is )?complex[^.?!]*/gi,
    "",
  );
  next = next.replace(/depending on complexity[^.?!]*/gi, "");
  next = next.replace(/complexity[- ]based pricing[^.?!]*/gi, "");
  next = next.replace(/Complex (?:work|tier)[^.?!]*/gi, "");
  next = next.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  return upgradeBareClosing(next, closingSeed, usedClosings);
}

export function hasVisitorGuardrailViolation(text: string): string | null {
  if (/\breviewed website answer\b/i.test(text)) return "reviewed-website-fallback";
  if (INTERVIEW_CTA_RE.test(text) || /Start AI Opportunity Map interview/i.test(text)) {
    return "interview-cta";
  }
  if (hasSiteUrlPath(text)) return "url-path";
  if (/\bfree\b/i.test(text.replace(/\b(?:not|never)\s+free\b/gi, " "))) return "free";
  if (/\bconsult(?:ation)?s?\b/i.test(text)) return "consult";
  if (/\b1[- ]hour\b/i.test(text)) return "1-hour";
  if (/\bFAQs?\b/.test(text)) return "faq";
  if (/\bROIA\b/.test(text) || /\bOpp\b/.test(text)) return "banned-abbrev";
  if (/\bDGX\b/.test(text)) return "dgx";
  if (/^\s*source\s*:/im.test(text) || /\bsource:\s/i.test(text)) return "source";
  if (/^\s*citation\s*:/im.test(text)) return "citation";
  if (/\b(?:knowledge|entry)[ -]?version\b/i.test(text)) return "version";
  if (/\b\d{4}-\d{2}-\d{2}\.preview/i.test(text)) return "version";
  if (/when (?:the operation is )?complex/i.test(text)) return "complex-tier";
  if (/depending on complexity|complexity[- ]based/i.test(text)) return "complex-tier";
  if (/\$\s?2,?000|\$\s?3,?000|\$\s?500|\$\s?99\b/.test(text)) return "other-price";
  const names = ["Vince", "Jackson", "Mary", "Sarah", "Vincent Jackson"];
  for (const name of names) {
    if (new RegExp(`\\b${name}\\b`, "i").test(text)) return "person-name";
  }
  if (hasDisallowedVincent(text)) return "person-name";
  return null;
}

function hasDisallowedVincent(text: string) {
  const parts = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  for (const sentence of parts) {
    if (!/\bVincent\b/.test(sentence)) continue;
    if (/so Vincent can learn about your business/i.test(sentence)) {
      continue;
    }
    if (sentence.includes(BOOKING_CTA_HREF) && /\[Book a call\]/.test(sentence)) {
      continue;
    }
    if (isCallbackInvite(sentence) || isCallbackConfirmation(sentence)) {
      continue;
    }
    return true;
  }
  return false;
}
