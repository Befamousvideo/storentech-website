/**
 * Spoken “AI” is two letters: “ay eye”. Transform for TTS only.
 * Live Talk to Sarah uses Vapi `voice.chunkPlan.formatPlan.replacements`
 * on every LLM reply before ElevenLabs, plus firstMessage through
 * toSpokenAi. `npm run voice:sample` runs toSpokenAi on each clip.
 * Chat transcripts, typed chat, and stored records keep “AI” via
 * fromSpokenAi / filterDisplayedVoiceTranscript.
 */
/** Pause so ElevenLabs speaks two letters, not a short “I”. */
export const SPOKEN_AI = "ay, eye";
export const SPOKEN_AI_GREETING = "ay, eye";
const SPOKEN_OPPORTUNITY_MAP = `${SPOKEN_AI_GREETING} Opportunity Map`;
const SPOKEN_OPPORTUNITY_MAPS = `${SPOKEN_AI_GREETING} Opportunity Maps`;

/** Vapi FormatPlan replacements. Applied to every spoken reply before TTS. */
export const VAPI_SPOKEN_AI_REPLACEMENTS = [
  { type: "regex" as const, regex: "\\bAI Opportunity Maps\\b", value: SPOKEN_OPPORTUNITY_MAPS },
  { type: "regex" as const, regex: "\\bai Opportunity Maps\\b", value: SPOKEN_OPPORTUNITY_MAPS },
  { type: "regex" as const, regex: "\\bAI Opportunity Map\\b", value: SPOKEN_OPPORTUNITY_MAP },
  { type: "regex" as const, regex: "\\bai Opportunity Map\\b", value: SPOKEN_OPPORTUNITY_MAP },
  { type: "regex" as const, regex: "\\bAI-", value: `${SPOKEN_AI} ` },
  { type: "regex" as const, regex: "\\bAI\\b", value: SPOKEN_AI },
  { type: "regex" as const, regex: "\\bai\\b", value: SPOKEN_AI },
  { type: "regex" as const, regex: "A\\.\\s*I\\.", value: SPOKEN_AI },
];

function rewriteSpokenAi(text: string, spoken: string) {
  return text
    .replace(/A\.\s*I\.-/g, `${spoken} `)
    .replace(/A\.\s*I\./g, spoken)
    .replace(/\bAI-/g, `${spoken} `)
    .replace(/\bAI\b/g, spoken);
}

/** Standalone AI, and AI-hyphen compounds (“AI-powered” → “ay eye powered”). Not MAIL/AIR. */
export function toSpokenAi(text: string) {
  return rewriteSpokenAi(
    text
      .replace(/\bAI Opportunity Maps\b/g, SPOKEN_OPPORTUNITY_MAPS)
      .replace(/\bai Opportunity Maps\b/g, SPOKEN_OPPORTUNITY_MAPS)
      .replace(/\bAI Opportunity Map\b/g, SPOKEN_OPPORTUNITY_MAP)
      .replace(/\bai Opportunity Map\b/g, SPOKEN_OPPORTUNITY_MAP),
    SPOKEN_AI,
  );
}

/** Greeting TTS: comma pause so “ay, eye” is two beats. */
export function toSpokenGreeting(text: string) {
  return rewriteSpokenAi(text, SPOKEN_AI_GREETING);
}

export function fromSpokenAi(text: string) {
  return text
    .replace(/\bay,\s*eye\b/gi, "AI")
    .replace(/\bay eye\b/gi, "AI")
    .replace(/A\.\s*I\./g, "AI");
}
