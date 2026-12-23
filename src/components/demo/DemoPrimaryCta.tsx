import { DemoLeadForm } from "@/components/demo/DemoLeadForm";
import { demoCtaKind } from "@/lib/demo/blocks";
import {
  DEMO_CALLBACK_LABEL,
  DEMO_CTA_HEADING,
  DEMO_INTERVIEW_LABEL,
} from "@/lib/demo/copy";
import {
  DEMO_BOOK_CALL_HREF,
  DEMO_BOOK_CALL_LABEL,
  DEMO_INTERVIEW_HREF,
  type DemoProspect,
} from "@/lib/demo/prospects";

export function DemoPrimaryCta({ prospect }: { prospect: DemoProspect }) {
  const kind = demoCtaKind(prospect);

  return (
    <section className="postcard-demo-cta" aria-labelledby="demo-cta-heading">
      <h2 id="demo-cta-heading">{DEMO_CTA_HEADING}</h2>
      {kind === "book" ? (
        <div className="btn-row">
          <a
            className="btn btn-solid"
            href={DEMO_BOOK_CALL_HREF}
            target="_blank"
            rel="noopener noreferrer"
          >
            {DEMO_BOOK_CALL_LABEL}
          </a>
        </div>
      ) : null}
      {kind === "interview" ? (
        <div className="btn-row">
          <a
            className="btn btn-solid"
            href={DEMO_INTERVIEW_HREF}
            target="_blank"
            rel="noopener noreferrer"
          >
            {DEMO_INTERVIEW_LABEL}
          </a>
        </div>
      ) : null}
      {kind === "callback" ? (
        <>
          <p className="postcard-demo-cta-kicker">{DEMO_CALLBACK_LABEL}</p>
          <DemoLeadForm prospect={prospect} mode="callback" />
        </>
      ) : null}
      {kind === "form" ? <DemoLeadForm prospect={prospect} mode="form" /> : null}
    </section>
  );
}
