"use client";

import { useEffect } from "react";
import { DemoOffer } from "@/components/demo/DemoOffer";
import { DemoPrimaryCta } from "@/components/demo/DemoPrimaryCta";
import { DemoServices } from "@/components/demo/DemoServices";
import { DemoVoiceWidget } from "@/components/demo/DemoVoiceWidget";
import { trackDemoPageView } from "@/lib/demo/analytics";
import type { DemoProspect, DemoVoiceCredentials } from "@/lib/demo/prospects";
import { demoExplanation, demoHeadline } from "@/lib/demo/copy";
import { offer } from "@/lib/site";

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
      <header className="page-hero">
        <div className="wrap-narrow">
          <h1>{demoHeadline(prospect.company)}</h1>
          <hr className="rule" />
          <p className="lede">{demoExplanation(prospect.company)}</p>
        </div>
      </header>

      <div className="wrap-narrow postcard-demo-panel">
        <DemoVoiceWidget prospect={prospect} credentials={credentials} />
        <DemoServices prospect={prospect} />
        <DemoPrimaryCta prospect={prospect} />
        <DemoOffer prospect={prospect} />
        <p className="postcard-demo-price">{offer.priceLine}</p>
      </div>
    </article>
  );
}
