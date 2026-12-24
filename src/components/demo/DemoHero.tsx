import {
  demoHeadline,
  demoHeroEyebrow,
  demoHeroSubhead,
} from "@/lib/demo/copy";
import {
  DEMO_BOOK_CALL_LABEL,
  demoBookCallHref,
  type DemoProspect,
} from "@/lib/demo/prospects";

export function DemoHero({ prospect }: { prospect: DemoProspect }) {
  return (
    <header className="page-hero">
      <div className="wrap-narrow">
        <p className="postcard-demo-eyebrow">{demoHeroEyebrow(prospect)}</p>
        <h1>{demoHeadline(prospect)}</h1>
        <hr className="rule" />
        <p className="lede">{demoHeroSubhead(prospect)}</p>
        <div className="btn-row" style={{ marginTop: "1.4rem" }}>
          <a
            className="btn btn-solid"
            href={demoBookCallHref(prospect)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {DEMO_BOOK_CALL_LABEL}
          </a>
        </div>
      </div>
    </header>
  );
}
