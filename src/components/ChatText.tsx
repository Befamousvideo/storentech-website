import type { ReactNode } from "react";
import styles from "@/components/FaqHelper.module.css";
import { REQUEST_CALLBACK_LABEL, REQUEST_CALLBACK_MARKDOWN } from "@/lib/chat/callback";
import { BOOK_A_CALL_MARKDOWN } from "@/lib/chat/closing";
import { BOOKING_CTA_HREF } from "@/lib/site";

const INCOMPLETE_MARKDOWN =
  /\[Book a call\]\([^)]*$|\[Book a call\]$|\[Book a cal{0,2}$|\[Book a$|\[Book$|\[B$|\[request a callback\]\([^)]*$|\[request a callback\]$|\[request a$|\[request$|\[r$/;

const TOKEN_RE = new RegExp(
  `(${escapeRegex(BOOK_A_CALL_MARKDOWN)}|${escapeRegex(REQUEST_CALLBACK_MARKDOWN)}|\\bBook a call\\b|\\b${escapeRegex(REQUEST_CALLBACK_LABEL)}\\b)`,
  "g",
);

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

type ChatTextProps = {
  text: string;
  onBookClick?: () => void;
  onCallbackClick?: () => void;
};

export function ChatText({ text, onBookClick, onCallbackClick }: ChatTextProps) {
  const nodes: ReactNode[] = [];
  const incomplete = text.search(INCOMPLETE_MARKDOWN);
  const visible = incomplete === -1 ? text : text.slice(0, incomplete);
  const re = new RegExp(TOKEN_RE.source, "g");
  let last = 0;
  let key = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(visible))) {
    if (match.index > last) {
      nodes.push(<span key={key}>{visible.slice(last, match.index)}</span>);
      key += 1;
    }
    const token = match[0];
    if (token === BOOK_A_CALL_MARKDOWN || token === "Book a call") {
      nodes.push(
        <a
          key={`${key}-book`}
          href={BOOKING_CTA_HREF}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onBookClick}
        >
          Book a call
        </a>,
      );
    } else {
      nodes.push(
        <button
          key={`${key}-callback`}
          type="button"
          className={styles.callbackLink}
          onClick={onCallbackClick}
        >
          {REQUEST_CALLBACK_LABEL}
        </button>,
      );
    }
    key += 1;
    last = match.index + token.length;
  }
  if (last < visible.length) {
    nodes.push(<span key={key}>{visible.slice(last)}</span>);
  }
  return <>{nodes}</>;
}
