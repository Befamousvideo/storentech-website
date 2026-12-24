import { demoShowMessageVincent } from "@/lib/demo/blocks";
import {
  DEMO_CTA_HEADING,
  DEMO_CTA_SUPPORT,
  DEMO_MESSAGE_VINCENT,
  DEMO_SIGNOFF,
} from "@/lib/demo/copy";
import {
  DEMO_BOOK_CALL_LABEL,
  demoBookCallHref,
  type DemoProspect,
} from "@/lib/demo/prospects";

export function DemoPrimaryCta({ prospect }: { prospect: DemoProspect }) {
  return (
    <section className="postcard-demo-cta" aria-labelledby="demo-cta-heading">
      <h2 id="demo-cta-heading">{DEMO_CTA_HEADING}</h2>
      <p>{DEMO_CTA_SUPPORT}</p>
      <div className="btn-row">
        <a
          className="btn btn-solid"
          href={demoBookCallHref(prospect)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {DEMO_BOOK_CALL_LABEL}
        </a>
      </div>
      {demoShowMessageVincent(prospect) ? (
        <p className="postcard-demo-secondary">
          <a href="/contact">{DEMO_MESSAGE_VINCENT}</a>
        </p>
      ) : null}
      <p className="postcard-demo-signoff">{DEMO_SIGNOFF}</p>
    </section>
  );
}
