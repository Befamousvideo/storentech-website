const LINK_RE = /\[[^\]]+\]\([^)]+\)/g;
const URL_RE = /https?:\/\/[^\s)]+/g;

export function maskMarkdownAndUrls(text: string) {
  const slots: string[] = [];
  let next = text;
  next = next.replace(LINK_RE, (match) => {
    const token = `⟦M${slots.length}⟧`;
    slots.push(match);
    return token;
  });
  next = next.replace(URL_RE, (match) => {
    const token = `⟦M${slots.length}⟧`;
    slots.push(match);
    return token;
  });
  return { next, slots };
}

export function unmaskMarkdownAndUrls(text: string, slots: string[]) {
  return slots.reduce((acc, original, index) => acc.replace(`⟦M${index}⟧`, original), text);
}

/** Split on sentence closers without treating dots inside markdown links or URLs as boundaries. */
export function splitMarkdownSentences(text: string): string[] {
  const one = text.replace(/\s+/g, " ").trim();
  if (!one) return [];
  const { next, slots } = maskMarkdownAndUrls(one);
  return next
    .split(/(?<=[.!?])\s+/)
    .filter((part) => part.length > 0)
    .map((part) => unmaskMarkdownAndUrls(part, slots));
}

export function joinSentences(parts: string[]) {
  return parts.join(" ").replace(/[ \t]{2,}/g, " ").trim();
}

/** Capitalize the first letter of each sentence after name-stripping. */
export function capitalizeSentences(text: string) {
  const { next, slots } = maskMarkdownAndUrls(text);
  const capped = next.replace(
    /(^|[.!?]\s+)([a-z])/g,
    (_match, prefix: string, letter: string) => prefix + letter.toUpperCase(),
  );
  return unmaskMarkdownAndUrls(capped, slots);
}

/** Semicolons are a hard fail. Turn each clause into its own sentence. */
export function splitSemicolonClauses(text: string) {
  if (!text.includes(";")) return text;
  return capitalizeSentences(text.replace(/\s*;+\s*/g, ". "));
}

/** Drop later sentences that repeat an earlier one, including Map-rank twins. */
export function stripRepeatedSentences(text: string) {
  const parts = splitMarkdownSentences(text);
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const part of parts) {
    let key = part.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (/the ai opportunity map ranks/.test(key)) {
      key = "the ai opportunity map ranks";
    } else {
      key = key.slice(0, 56);
    }
    if (!key || seen.has(key)) continue;
    seen.add(key);
    kept.push(part);
  }
  return joinSentences(kept);
}

/** All-caps ROI is banned in visitor replies. Spell it out instead. */
export function stripAllCapsRoi(text: string) {
  return text
    .replace(/\ban Automation ROI Analysis\b/g, "an automation return-on-investment analysis")
    .replace(/\bAutomation ROI Analysis\b/g, "an automation return-on-investment analysis")
    .replace(/\bROI\b/g, "return on investment");
}

export function stripUsefulContextSentences(text: string) {
  return joinSentences(
    splitMarkdownSentences(text).filter(
      (part) => !/useful context/i.test(part) && !/on the record/i.test(part),
    ),
  );
}

export function polishReplySentences(text: string) {
  return stripRepeatedSentences(
    splitSemicolonClauses(stripUsefulContextSentences(stripAllCapsRoi(text))),
  );
}
