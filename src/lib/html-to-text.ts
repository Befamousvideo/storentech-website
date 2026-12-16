const HEADING = /^h([1-6])$/;
const SKIP_TAGS = new Set(["script", "style", "noscript", "svg", "picture"]);
const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function attr(raw: string, name: string) {
  const match = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i").exec(
    raw,
  );
  return match?.[2] ?? match?.[3] ?? "";
}

function decodeEntities(text: string) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) =>
      String.fromCharCode(Number.parseInt(code, 10)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
      String.fromCharCode(Number.parseInt(code, 16)),
    );
}

export function absolutizeHref(href: string, origin: string) {
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith("#")) return "";
  if (/^(mailto:|tel:|javascript:)/i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  try {
    return new URL(trimmed, `${origin}/`).toString();
  } catch {
    return trimmed;
  }
}

function collapseWhitespace(text: string) {
  return text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

type Frame = {
  tag: string;
  href?: string;
  heading?: number;
  skip: boolean;
};

/**
 * Convert rendered page/article HTML into readable markdown.
 * Scripts, styles, and images are dropped so the file stays copy, not chrome.
 */
export function htmlToMarkdown(html: string, origin: string) {
  const frames: Frame[] = [{ tag: "root", skip: false }];
  let out = "";
  const tokenizer =
    /<!--[\s\S]*?-->|<(\/)?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|([^<]+)/g;

  for (const match of html.matchAll(tokenizer)) {
    if (match[0].startsWith("<!--")) continue;
    const text = match[4];
    if (text != null) {
      if (frames[frames.length - 1]?.skip) continue;
      const decoded = decodeEntities(text).replace(/\s+/g, " ");
      if (!decoded.trim()) continue;
      // React can drop newline-indent between interpolations, gluing
      // "12 months" + "after" into "12 monthsafter".
      if (out && /\w$/.test(out) && /^\w/.test(decoded.trimStart())) {
        out += decoded.replace(/^\s*/, " ");
      } else {
        out += decoded;
      }
      continue;
    }

    const closing = Boolean(match[1]);
    const tag = (match[2] ?? "").toLowerCase();
    const attrs = match[3] ?? "";
    const selfClosing = VOID_TAGS.has(tag) || /\/\s*$/.test(attrs);

    if (closing) {
      const index = frames.findLastIndex((frame) => frame.tag === tag);
      if (index < 0) continue;
      const frame = frames[index];
      frames.length = index;
      if (frame?.skip) continue;
      if (frame?.href) {
        const abs = absolutizeHref(frame.href, origin);
        if (abs) {
          const start = out.lastIndexOf("[");
          if (start >= 0) {
            const label = out.slice(start + 1).trim();
            out = `${out.slice(0, start)}[${label}](${abs})`;
          }
        }
      } else if (frame?.heading) {
        out += "\n\n";
      } else if (
        tag === "p" ||
        tag === "div" ||
        tag === "section" ||
        tag === "article" ||
        tag === "header" ||
        tag === "aside" ||
        tag === "blockquote" ||
        tag === "figure" ||
        tag === "figcaption" ||
        tag === "ul" ||
        tag === "ol" ||
        tag === "form" ||
        tag === "fieldset" ||
        tag === "tr" ||
        tag === "button"
      ) {
        out += "\n\n";
      } else if (tag === "li") {
        out += "\n";
      }
      continue;
    }

    if (tag === "br") {
      if (!frames[frames.length - 1]?.skip) out += "\n";
      continue;
    }
    if (tag === "hr") {
      if (!frames[frames.length - 1]?.skip) out += "\n\n";
      continue;
    }
    if (tag === "img" || tag === "source" || tag === "input") continue;

    const parentSkip = frames[frames.length - 1]?.skip ?? false;
    const className = attr(attrs, "class");
    const skip =
      parentSkip ||
      SKIP_TAGS.has(tag) ||
      /\bhoneypot\b/.test(className) ||
      /\bsr-only\b/.test(className);
    const heading = HEADING.exec(tag);
    const frame: Frame = { tag, skip };

    if (!skip && tag === "a") frame.href = attr(attrs, "href");
    if (!skip && heading) {
      frame.heading = Number(heading[1]);
      out += `\n\n${"#".repeat(frame.heading)} `;
    }
    if (!skip && tag === "li") out += "\n- ";
    if (!skip && tag === "a") out += "[";

    if (!selfClosing && !VOID_TAGS.has(tag)) frames.push(frame);
  }

  return collapseWhitespace(out);
}

export function dropMatchingHeading(markdown: string, title: string) {
  const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return markdown
    .replace(new RegExp(`^#+\\s+${escaped}\\s*(?:\\n+|$)`, "i"), "")
    .trim();
}

export function shiftMarkdownHeadings(markdown: string, by: number) {
  if (by === 0) return markdown;
  return markdown.replace(/^#{1,6} /gm, (match) => {
    const next = Math.min(match.trim().length + by, 6);
    return `${"#".repeat(next)} `;
  });
}
