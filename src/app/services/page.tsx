import type { Metadata } from "next";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { MapValueCard } from "@/components/MapValueCard";
import {
  SERVICES_META_DESCRIPTION,
  SERVICES_META_TITLE,
  SERVICES_PATH,
  servicesAdvertising,
  servicesAutomation,
  servicesCopy,
  servicesMapCopy,
  servicesMarketing,
  servicesSparkCopy,
} from "@/lib/services";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: SERVICES_META_TITLE,
  description: SERVICES_META_DESCRIPTION,
  alternates: { canonical: SERVICES_PATH },
};

function ServiceCtas() {
  return (
    <div className="btn-row" style={{ marginTop: "1.5rem" }}>
      <InterviewLink className="btn btn-solid">
        {site.offer.interviewCta}
      </InterviewLink>
      <IntakeLink className="btn">{site.offer.bookingCta}</IntakeLink>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <>
      <header className="page-hero">
        <div className="wrap">
          <p className="kicker">{servicesCopy.kicker}</p>
          <h1>{servicesCopy.headline}</h1>
          <hr className="rule" />
          <p className="lede">{servicesCopy.lede}</p>
          <ServiceCtas />
        </div>
      </header>

      <section className="section" id="opportunity-map">
        <div className="wrap">
          <p className="kicker">{servicesMapCopy.kicker}</p>
          <h2>{servicesMapCopy.headline}</h2>
          <p className="lede" style={{ marginTop: "1.15rem" }}>
            {servicesMapCopy.lede}
          </p>
          <MapValueCard />
          <ServiceCtas />
        </div>
      </section>

      <section className="section section-tan" id="spark">
        <div className="wrap">
          <p className="kicker">{servicesSparkCopy.kicker}</p>
          <h2 className="home-headline">{servicesSparkCopy.headline}</h2>
          <p className="lede" style={{ marginTop: "1.15rem" }}>
            {servicesSparkCopy.lede}
          </p>
        </div>
        <div className="home-proof-strip" aria-label="Hardware">
          <div className="wrap">
            <p>{servicesSparkCopy.proof}</p>
          </div>
        </div>
        <div className="wrap home-pillar" id="data">
          <h2>{servicesSparkCopy.dataTitle}</h2>
          <p className="lede">{servicesSparkCopy.dataBody}</p>
        </div>
      </section>

      <section className="section" id="advertising">
        <div className="wrap">
          <p className="kicker">{servicesAdvertising.kicker}</p>
          <h2>{servicesAdvertising.title}</h2>
          <p className="lede" style={{ marginTop: "1.15rem" }}>
            {servicesAdvertising.body}
          </p>
        </div>
      </section>

      <section className="section section-tan" id="marketing">
        <div className="wrap">
          <p className="kicker">{servicesMarketing.kicker}</p>
          <h2>{servicesMarketing.title}</h2>
          <p className="lede" style={{ marginTop: "1.15rem" }}>
            {servicesMarketing.body}
          </p>
        </div>
      </section>

      <section className="section" id="automation">
        <div className="wrap">
          <div className="work-group">
            <div className="work-group-head">
              <p className="kicker">{servicesAutomation.kicker}</p>
              <h2>{servicesAutomation.headline}</h2>
              <p className="lede">{servicesAutomation.lede}</p>
            </div>
            <div className="job-grid">
              {servicesAutomation.jobs.slice(0, 3).map((job) => (
                <article className="card" key={job.title}>
                  <h3>{job.title}</h3>
                  <p>{job.body}</p>
                </article>
              ))}
            </div>
            <div className="job-grid two" style={{ marginTop: "18px" }}>
              {servicesAutomation.jobs.slice(3).map((job) => (
                <article className="card" key={job.title}>
                  <h3>{job.title}</h3>
                  <p>{job.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tan cta-band">
        <div className="wrap">
          <p className="kicker">Start</p>
          <h2>Pay for the map. Then the Build Plan.</h2>
          <ServiceCtas />
        </div>
      </section>
    </>
  );
}
