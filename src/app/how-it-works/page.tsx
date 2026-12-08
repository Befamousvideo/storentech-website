import type { Metadata } from "next";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { MapValueCard } from "@/components/MapValueCard";
import { SarahPhoneImage } from "@/components/SarahContact";
import { homeHowItWorks } from "@/lib/home";
import { site } from "@/lib/site";

const HOW_IT_WORKS_DESCRIPTION =
  "Book a call so we can learn about your business. Then an AI Opportunity Map. AI Opportunity Maps start at $1,000. Then we build the automations that pay back first, scoped from the Map.";

export const metadata: Metadata = {
  title: homeHowItWorks.heading,
  description: HOW_IT_WORKS_DESCRIPTION,
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    title: `${homeHowItWorks.heading} · StorenTech AI`,
    description: HOW_IT_WORKS_DESCRIPTION,
    url: "/how-it-works",
  },
  twitter: {
    card: "summary_large_image",
    title: `${homeHowItWorks.heading} · StorenTech AI`,
    description: HOW_IT_WORKS_DESCRIPTION,
  },
};

export default function HowItWorksPage() {
  return (
    <>
      <header className="page-hero">
        <div className="wrap">
          <p className="kicker">How it works</p>
          <h1>{homeHowItWorks.heading}</h1>
          <hr className="rule" />
          <p className="lede">
            Book a call so we can learn about your business. Then an AI
            Opportunity Map. {site.offer.priceLine} Then we build the
            automations that pay back first, scoped from the Map.
          </p>
          <div className="btn-row" style={{ marginTop: "1.7rem" }}>
            <InterviewLink className="btn btn-solid">
              {site.offer.interviewCta}
            </InterviewLink>
            <IntakeLink className="btn">{site.offer.bookingCta}</IntakeLink>
            <SarahPhoneImage className="sarah-phone" />
          </div>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="engagement">
            {homeHowItWorks.steps.map((step) => (
              <article className="engagement-row" key={step.n}>
                <div className="n">{step.n}</div>
                <div>
                  <h3>{step.title}</h3>
                  {step.n === "02" ? (
                    <MapValueCard />
                  ) : (
                    <p>{step.body}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tan">
        <div className="wrap split">
          <div>
            <p className="kicker">What you buy</p>
            <h2>Pay for the map. Then we build what pays.</h2>
          </div>
          <div className="copy">
            <p>{site.offer.capacity}</p>
            <p>
              The analysis prices the first build against your real numbers —
              conversation volume, close rate, after-hours leakage, owner time.
              Humans stay in the loop. AI does the grind humans hate; humans
              do what AI can’t. We stay on as operator.
            </p>
            <p>
              Proof is process, not a case-study reel: book a call, pay for the
              map, build what pays if it earns.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
