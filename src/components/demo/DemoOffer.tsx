import { DEMO_OFFER_HEADING, DEMO_OFFER_PLACEHOLDER } from "@/lib/demo/copy";
import { demoShowOffer } from "@/lib/demo/blocks";
import type { DemoProspect } from "@/lib/demo/prospects";

export function DemoOffer({ prospect }: { prospect: DemoProspect }) {
  if (!demoShowOffer(prospect)) return null;
  return (
    <section className="postcard-demo-offer" aria-labelledby="demo-offer-heading">
      <h2 id="demo-offer-heading">{DEMO_OFFER_HEADING}</h2>
      <p className="postcard-demo-offer-placeholder">{DEMO_OFFER_PLACEHOLDER}</p>
    </section>
  );
}
