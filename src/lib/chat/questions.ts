export function splitVisitorQuestions(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const byMark = trimmed
    .split(/(?<=[?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (byMark.length >= 2) return byMark.slice(0, 4);
  const andParts = trimmed
    .split(/\s+(?:and also|and)\s+(?=(?:what|how|can|do|where|who|why|is)\b)/i)
    .map((part) => part.trim())
    .filter(Boolean);
  if (andParts.length >= 2) return andParts.slice(0, 4);
  return [trimmed];
}

export function firstSentence(text: string) {
  const match = text.replace(/\s+/g, " ").trim().match(/^[^.!?]+[.!?]/);
  return (match?.[0] ?? text).trim();
}
