/**
 * Spoken “AI” is two letters: “ay eye”. Transform for TTS only
 * (live Talk to Sarah firstMessage and `npm run voice:sample`).
 * Chat transcripts, typed chat, and stored records keep “AI” via
 * fromSpokenAi / filterDisplayedVoiceTranscript.
 *
 * Live Talk to Sarah: there is no Vapi hook that rewrites the LLM token
 * stream before ElevenLabs TTS. A pronunciation-dictionary alias on
 * eleven_v4_turbo is ignored. So we (1) run firstMessage through toSpokenAi
 * and (2) tell the model to write “ay eye” in spoken replies. Displayed
 * transcripts run fromSpokenAi so visitors still see “AI”.
 */
const SPOKEN = "ay eye";

/** Standalone AI, and AI-hyphen compounds (“AI-powered” → “ay eye powered”). Not MAIL/AIR. */
export function toSpokenAi(text: string) {
  return text
    .replace(/A\.\s*I\.-/g, `${SPOKEN} `)
    .replace(/A\.\s*I\./g, SPOKEN)
    .replace(/\bAI-/g, `${SPOKEN} `)
    .replace(/\bAI\b/g, SPOKEN);
}

export function fromSpokenAi(text: string) {
  return text
    .replace(/\bay eye\b/gi, "AI")
    .replace(/A\.\s*I\./g, "AI");
}
