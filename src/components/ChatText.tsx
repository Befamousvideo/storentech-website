import type { ReactNode } from "react";
import { BOOK_A_CALL_MARKDOWN } from "@/lib/chat/closing";
import { BOOKING_CTA_HREF } from "@/lib/site";

const INCOMPLETE_MARKDOWN =
  /\[Book a call\]\([^)]*$|\[Book a call\]$|\[Book a cal{0,2}$|\[Book a$|\[Book$|\[B$/;

type ChatTextProps = {
  text: string;
  onBookClick?: () => void;
};

export function ChatText({ text, onBookClick }: ChatTextProps) {
  const nodes: ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const idx = remaining.indexOf(BOOK_A_CALL_MARKDOWN);
    if (idx === -1) {
      const incomplete = remaining.search(INCOMPLETE_MARKDOWN);
      const visible = incomplete === -1 ? remaining : remaining.slice(0, incomplete);
      if (visible) nodes.push(<span key={key}>{visible}</span>);
      break;
    }
    if (idx > 0) {
      nodes.push(<span key={key}>{remaining.slice(0, idx)}</span>);
      key += 1;
    }
    nodes.push(
      <a
        key={`${key}-link`}
        href={BOOKING_CTA_HREF}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onBookClick}
      >
        Book a call
      </a>,
    );
    key += 1;
    remaining = remaining.slice(idx + BOOK_A_CALL_MARKDOWN.length);
  }

  return <>{nodes}</>;
}
