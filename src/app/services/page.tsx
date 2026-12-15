import type { Metadata } from "next";
import { IntakeLink } from "@/components/IntakeLink";
import { MapValueCard } from "@/components/MapValueCard";
import { StructuredData } from "@/components/StructuredData";
import { homeHowItWorks } from "@/lib/home";
import {
  SERVICES_META_DESCRIPTION,
  SERVICES_META_TITLE,
  SERVICES_PATH,
  servicesAutomateHeading,
  servicesBreadcrumbLd,
  servicesCopy,
  servicesGetFoundHeading,
  servicesItemListLd,
  servicesPrivateHeading,
  servicesQuestionsHeading,
  servicesSections,
  servicesSparkCopy,
  servicesStartHere,
} from "@/lib/services";
import { site } from "@/lib/site";
import { servicesFaqs, siteFaqPageLd } from "@/lib/site-faqs";

export const metadata: Metadata = {
  title: { absolute: SERVICES_META_TITLE },
  description: SERVICES_META_DESCRIPTION,
  alternates: { canonical: SERVICES_PATH },
  robots: { index: true, follow: true },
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
      <IntakeLink className="btn btn-solid">{site.offer.bookingCta}</IntakeLink>
    </div>
  );
}

const automateSections = servicesSections.filter(
  (section) => section.group === "automate",
);
const getFoundSections = servicesSections.filter(
  (section) => section.group === "get-found",
);
const startSection = servicesSections.find(
  (section) => section.group === "start",
)!;
const privateSection = servicesSections.find(
  (section) => section.group === "private",
)!;

export default function ServicesPage() {
  return (
    <>
      <StructuredData data={servicesItemListLd()} />
      <StructuredData data={servicesBreadcrumbLd()} />
      <StructuredData data={siteFaqPageLd(servicesFaqs)} />

      <header className="page-hero">
        <div className="wrap">
          <p className="kicker">{servicesCopy.kicker}</p>
          <h1>{servicesCopy.headline}</h1>
          <hr className="rule" />
          <p className="lede">{servicesCopy.lede}</p>
          <ServiceCtas />
        </div>
      </header>

      <section className="section" id={startSection.id}>
        <div className="wrap">
          <h2>{servicesStartHere.heading}</h2>
          <p className="lede" style={{ marginTop: "1.15rem" }}>
            {startSection.description}
          </p>
          {startSection.extra ? (
            <p className="lede">{startSection.extra}</p>
          ) : null}
          <MapValueCard />
          <div className="engagement" style={{ marginTop: "2rem" }}>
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
          <ServiceCtas />
        </div>
      </section>

      <section className="section section-tan" id="automations">
        <div className="wrap">
          <h2>{servicesAutomateHeading}</h2>
          {automateSections.map((section) => (
            <article className="services-item" id={section.id} key={section.id}>
              <h3>{section.heading}</h3>
              <p className="lede">{section.description}</p>
              {section.extra ? <p className="lede">{section.extra}</p> : null}
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="get-found">
        <div className="wrap">
          <h2>{servicesGetFoundHeading}</h2>
          {getFoundSections.map((section) => (
            <article className="services-item" id={section.id} key={section.id}>
              <h3>{section.heading}</h3>
              <p className="lede">{section.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-tan" id={privateSection.id}>
        <div className="wrap">
          <h2>{servicesPrivateHeading}</h2>
          <p className="lede" style={{ marginTop: "1.15rem" }}>
            {privateSection.description}
          </p>
          <p className="lede">{servicesSparkCopy.proof}</p>
          <h3>{servicesSparkCopy.dataTitle}</h3>
          <p className="lede">{servicesSparkCopy.dataBody}</p>
          <ServiceCtas />
        </div>
      </section>

      <section className="section" id="questions">
        <div className="wrap">
          <h2>{servicesQuestionsHeading}</h2>
          <div className="site-faq">
            {servicesFaqs.map((item) => (
              <article className="faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
