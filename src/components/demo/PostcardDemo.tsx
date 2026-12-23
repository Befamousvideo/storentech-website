"use client";

import { useEffect } from "react";
import { DemoVoiceWidget } from "@/components/demo/DemoVoiceWidget";
import { trackDemoPageView } from "@/lib/demo/analytics";
import {
  DEMO_BOOK_CALL_HREF,
  DEMO_BOOK_CALL_LABEL,
  type DemoProspect,
  type DemoVoiceCredentials,
} from "@/lib/demo/prospects";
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
        <section className="blog-cta">
          <div className="btn-row">
            <a
              className="btn"
              href={DEMO_BOOK_CALL_HREF}
              target="_blank"
              rel="noopener noreferrer"
            >
              {DEMO_BOOK_CALL_LABEL}
            </a>
          </div>
          <p className="postcard-demo-price">{offer.priceLine}</p>
        </section>
      </div>
    </article>
  );
}
