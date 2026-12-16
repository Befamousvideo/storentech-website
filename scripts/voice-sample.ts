/**
 * Render three sample Sarah voice replies through ElevenLabs.
 *
 *   ELEVENLABS_API_KEY=... npm run voice:sample
 *
 * Writes mp3s to artifacts/voice-sample/. Uses the same spoken-AI transform
 * as Talk to Sarah. Voice id dD7THXG4BVkLBK6CMxrw is the saved Sarah voice;
 * this script does not change the Vapi assistant.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { toSpokenAi, toSpokenGreeting } from "@/lib/voice-chat/speak-ai";
import {
  SARAH_ELEVENLABS_VOICE_ID,
  VOICE_SAMPLE_REPLIES,
} from "@/lib/voice-chat/samples";

export { SARAH_ELEVENLABS_VOICE_ID, VOICE_SAMPLE_REPLIES };

const API = "https://api.elevenlabs.io/v1/text-to-speech";

function outDir() {
  return join(process.cwd(), "artifacts", "voice-sample");
}

async function renderSample(apiKey: string, slug: string, spoken: string) {
  const response = await fetch(`${API}/${SARAH_ELEVENLABS_VOICE_ID}`, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      Accept: "audio/mpeg",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: spoken,
      model_id: "eleven_v4_turbo",
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`ElevenLabs ${response.status} for ${slug}: ${detail.slice(0, 200)}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const file = join(outDir(), `${slug}.mp3`);
  writeFileSync(file, bytes);
  return file;
}

async function main() {
  mkdirSync(outDir(), { recursive: true });
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim() || "";
  for (const sample of VOICE_SAMPLE_REPLIES) {
    const spoken =
      sample.slug === "greeting" ? toSpokenGreeting(sample.text) : toSpokenAi(sample.text);
    const textFile = join(outDir(), `${sample.slug}.txt`);
    writeFileSync(textFile, `${spoken}\n`);
    console.log(`${sample.label} spoken: ${spoken}`);
    console.log(`${sample.label} text: ${textFile}`);
    if (!apiKey) continue;
    const file = await renderSample(apiKey, sample.slug, spoken);
    console.log(`${sample.label} mp3: ${file}`);
  }
  if (!apiKey) {
    console.log("No ELEVENLABS_API_KEY in env; wrote spoken text only, did not render mp3s.");
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
