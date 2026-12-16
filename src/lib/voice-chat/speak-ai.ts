/**
 * Spoken “AI” is two letters. Transform for TTS only.
 * Chat transcripts keep “AI”.
 */
const MAP = "AI Opportunity Map";
const SPOKEN_MAP = "A.I. Opportunity Map";

export function toSpokenAi(text: string) {
  const slots: string[] = [];
  let next = text.replace(/AI Opportunity Map/g, () => {
    const token = `⟦MAP${slots.length}⟧`;
    slots.push(SPOKEN_MAP);
    return token;
  });
  next = next.replace(/\bAI\b/g, "A.I.");
  return slots.reduce((acc, spoken, index) => acc.replace(`⟦MAP${index}⟧`, spoken), next);
}

export function fromSpokenAi(text: string) {
  let next = text.replace(/A\.I\.\s+Opportunity Map/g, MAP);
  next = next.replace(/A\.I\./g, "AI");
  next = next.replace(/A\.\s*I\./g, "AI");
  return next;
}
