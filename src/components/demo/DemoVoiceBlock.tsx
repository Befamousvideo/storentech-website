import { DemoVoiceWidget } from "@/components/demo/DemoVoiceWidget";
import {
  DEMO_BANNER,
  DEMO_SARAH_LINE,
  DEMO_VOICE_CAPTION,
  DEMO_VOICE_HEADING,
  demoVoiceIntro,
  demoVoicePrompt,
} from "@/lib/demo/copy";
import type { DemoProspect, DemoVoiceCredentials } from "@/lib/demo/prospects";

export function DemoVoiceBlock({
  prospect,
  credentials,
}: {
  prospect: DemoProspect;
  credentials: DemoVoiceCredentials;
}) {
  return (
    <section className="postcard-demo-voice" aria-labelledby="demo-voice-heading">
      <p className="postcard-demo-banner" role="note">
        {DEMO_BANNER}
      </p>
      <h2 id="demo-voice-heading">{DEMO_VOICE_HEADING}</h2>
      <p className="postcard-demo-sarah">{DEMO_SARAH_LINE}</p>
      <p>{demoVoiceIntro(prospect)}</p>
      <p className="postcard-demo-prompt">{demoVoicePrompt(prospect)}</p>
      <DemoVoiceWidget prospect={prospect} credentials={credentials} />
      <p className="postcard-demo-caption">{DEMO_VOICE_CAPTION}</p>
    </section>
  );
}
