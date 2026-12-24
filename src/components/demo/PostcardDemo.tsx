"use client";

import { useEffect } from "react";
import { DemoHero } from "@/components/demo/DemoHero";
import { DemoHowItWorks } from "@/components/demo/DemoHowItWorks";
import { DemoPrimaryCta } from "@/components/demo/DemoPrimaryCta";
import { DemoServices } from "@/components/demo/DemoServices";
import { DemoVoiceBlock } from "@/components/demo/DemoVoiceBlock";
import { trackDemoPageView } from "@/lib/demo/analytics";
import type { DemoProspect, DemoVoiceCredentials } from "@/lib/demo/prospects";

export function PostcardDemo({
  prospect,
  credentials,
}: {
  prospect: DemoProspect;
  credentials: DemoVoiceCredentials;
}) {
  useEffect(() => {
    trackDemoPageView(prospect.slug);
  }, [prospect.slug]);

  return (
    <article className="postcard-demo">
      <meta name="robots" content="noindex, nofollow" />
      <DemoHero prospect={prospect} />
      <div className="wrap-narrow postcard-demo-panel">
        <DemoVoiceBlock prospect={prospect} credentials={credentials} />
        <DemoServices prospect={prospect} />
        <DemoPrimaryCta prospect={prospect} />
        <DemoHowItWorks prospect={prospect} />
      </div>
    </article>
  );
}
