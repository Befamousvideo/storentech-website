import type { Metadata } from "next";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { MapValueCard } from "@/components/MapValueCard";
import { StructuredData } from "@/components/StructuredData";
import { homeHowItWorks } from "@/lib/home";
import {
  SERVICES_META_DESCRIPTION,
  SERVICES_META_TITLE,
  SERVICES_PATH,
  servicesBreadcrumbLd,
  servicesCopy,
  servicesGetStarted,
  servicesItemListLd,
  servicesSections,
  servicesSparkCopy,
} from "@/lib/services";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: SERVICES_META_TITLE },
  description: SERVICES_META_DESCRIPTION,
  alternates: { canonical: SERVICES_PATH },
  openGraph: {
    title: SERVICES_META_TITLE,
    description: SERVICES_META_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SERVICES_META_TITLE,
    description: SERVICES_META_DESCRIPTION,
  },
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
      <StructuredData data={servicesItemListLd()} />
      <StructuredData data={servicesBreadcrumbLd()} />

      <header className="page-hero">
        <div className="wrap">
          <p className="kicker">{servicesCopy.kicker}</p>
          <h1>{servicesCopy.headline}</h1>
          <hr className="rule" />
          <p className="lede">{servicesCopy.lede}</p>
          <ServiceCtas />
        </div>
      </header>

      <section className="section" id="how-we-get-started">
        <div className="wrap">
          <h2>{servicesGetStarted.heading}</h2>
          <div className="engagement">
            {homeHowItWorks.steps.map((step) => (
              <article className="engagement-row" key={step.n}>
                <div className="n">{step.n}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="lede" style={{ marginTop: "1.5rem" }}>
            {servicesGetStarted.consult}
          </p>
        </div>
      </section>

      {servicesSections.map((section, index) => {
        const tan = index % 2 === 0;
        if (section.id === "private-local-ai") {
          return (
            <section
              className={`section${tan ? " section-tan" : ""}`}
              id={section.id}
              key={section.id}
            >
              <div className="wrap">
                <h2>{section.label}</h2>
                <p className="lede" style={{ marginTop: "1.15rem" }}>
                  {section.description}
                </p>
              </div>
              <div className="home-proof-strip" aria-label="Hardware">
                <div className="wrap">
                  <p>{servicesSparkCopy.proof}</p>
                </div>
              </div>
              <div className="wrap home-pillar" id="data">
                <h3>{servicesSparkCopy.dataTitle}</h3>
                <p className="lede">{servicesSparkCopy.dataBody}</p>
                <p className="lede">{servicesSparkCopy.lede}</p>
                <p className="lede">{servicesSparkCopy.headline}</p>
              </div>
              <div className="wrap">
                <ServiceCtas />
              </div>
            </section>
          );
        }

        return (
          <section
            className={`section${tan ? " section-tan" : ""}`}
            id={section.id}
            key={section.id}
          >
            <div className="wrap">
              <h2>{section.label}</h2>
              <p className="lede" style={{ marginTop: "1.15rem" }}>
                {section.description}
              </p>
              {section.extra ? (
                <p className="lede">{section.extra}</p>
              ) : null}
              {section.id === "opportunity-map" ? <MapValueCard /> : null}
              <ServiceCtas />
            </div>
          </section>
        );
      })}
    </>
  );
}
