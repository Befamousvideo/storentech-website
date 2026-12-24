import {
  DEMO_HOW_HEADING,
  DEMO_HOW_STEPS,
  DEMO_HOW_TRUST,
  DEMO_SIGNOFF,
} from "@/lib/demo/copy";
import {
  DEMO_BOOK_CALL_LABEL,
  demoBookCallHref,
  type DemoProspect,
} from "@/lib/demo/prospects";

export function DemoHowItWorks({ prospect }: { prospect: DemoProspect }) {
  return (
    <section className="postcard-demo-how" aria-labelledby="demo-how-heading">
      <h2 id="demo-how-heading">{DEMO_HOW_HEADING}</h2>
      <p>{DEMO_HOW_TRUST}</p>
      <ol>
        {DEMO_HOW_STEPS.map((step) => (
          <li key={step.title}>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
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
      <p className="postcard-demo-signoff">{DEMO_SIGNOFF}</p>
    </section>
  );
}
