import {
  DEMO_BOOK_CALL_HREF,
  DEMO_BOOK_CALL_LABEL,
} from "@/lib/demo/prospects";
import { demoEndedBody, demoEndedHeading } from "@/lib/demo/copy";

export function DemoEnded() {
  return (
    <article className="postcard-demo">
      <meta name="robots" content="noindex, nofollow" />
      <header className="page-hero">
        <div className="wrap-narrow">
          <h1>{demoEndedHeading()}</h1>
          <hr className="rule" />
          <p className="lede">{demoEndedBody()}</p>
          <div className="btn-row" style={{ marginTop: "1.6rem" }}>
            <a
              className="btn btn-solid"
              href={DEMO_BOOK_CALL_HREF}
              target="_blank"
              rel="noopener noreferrer"
            >
              {DEMO_BOOK_CALL_LABEL}
            </a>
          </div>
        </div>
      </header>
    </article>
  );
}
