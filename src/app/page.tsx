import type { Metadata } from "next";
import Link from "next/link";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { SarahContact } from "@/components/SarahContact";
import { StructuredData } from "@/components/StructuredData";
import {
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
  homeAutomations,
  homeFinalCta,
  homeHero,
  homeHowItWorks,
  homeMapValue,
  homeServicesBand,
  homeWhoWeHelp,
} from "@/lib/home";
import { SERVICES_PATH } from "@/lib/services";
import { professionalServiceLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { siteFaqPageLd, siteFaqs } from "@/lib/site-faqs";

export const metadata: Metadata = {
  title: { absolute: HOME_META_TITLE },
  description: HOME_META_DESCRIPTION,
  openGraph: {
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
  },
};

function HomeCtas() {
  return (
    <div className="btn-row">
      <InterviewLink className="btn btn-solid">
        {site.offer.interviewCta}
      </InterviewLink>
      <IntakeLink className="btn">{site.offer.bookingCta}</IntakeLink>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <StructuredData data={professionalServiceLd()} />
      <StructuredData data={siteFaqPageLd(siteFaqs)} />

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="kicker">{homeHero.kicker}</p>
            <h1 className="home-headline">{homeHero.headline}</h1>
            <p className="lede">{homeHero.subhead}</p>
            <div className="btn-row" style={{ marginTop: "1.5rem" }}>
              <InterviewLink className="btn btn-solid">
                {site.offer.interviewCta}
              </InterviewLink>
              <IntakeLink className="btn">{site.offer.bookingCta}</IntakeLink>
            </div>
            <p className="home-text-link">
              <Link href={SERVICES_PATH}>{homeHero.servicesLink}</Link>
            </p>
          </div>

          <aside className="demo-card" aria-label="Talk to Sarah">
            <p className="kicker">{homeHero.sarahKicker}</p>
            <SarahContact
              className="sarah-contact"
              primaryClassName="sarah-contact-primary"
              secondaryClassName="sarah-contact-secondary"
              secondary={homeHero.sarahSecondary}
            />
            <p className="hero-panel-meta">{site.location.full}</p>
          </aside>
        </div>
      </section>

      {homeAutomations.map((section, index) => (
        <section
          className={`section home-pillar${index % 2 === 1 ? " section-tan" : ""}`}
          id={section.id}
          key={section.id}
        >
          <div className="wrap">
            <h2>{section.title}</h2>
            <p className="lede">{section.body}</p>
          </div>
        </section>
      ))}

      <section className="section" id="map-value">
        <div className="wrap">
          <h2>{homeMapValue.heading}</h2>
          <ul className="home-map-list">
            {homeMapValue.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="lede">{homeMapValue.trust}</p>
        </div>
      </section>

      <section className="section section-tan" id="how-it-works">
        <div className="wrap">
          <h2>{homeHowItWorks.heading}</h2>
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
        </div>
      </section>

      <section className="section" id="who-we-help">
        <div className="wrap">
          <h2>{homeWhoWeHelp.heading}</h2>
          <p className="lede">{homeWhoWeHelp.line}</p>
          <div className="pill-row">
            {homeWhoWeHelp.pills.map((pill) =>
              "href" in pill && pill.href ? (
                <Link className="pill" href={pill.href} key={pill.label}>
                  {pill.label}
                </Link>
              ) : (
                <span className="pill" key={pill.label}>
                  {pill.label}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="section section-tan" id="see-services">
        <div className="wrap">
          <h2>{homeServicesBand.heading}</h2>
          <p className="lede">{homeServicesBand.line}</p>
          <p className="home-text-link">
            <Link href={SERVICES_PATH}>{homeServicesBand.link}</Link>
          </p>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="wrap">
          <h2>Common questions</h2>
          <div className="site-faq">
            {siteFaqs.map((item) => (
              <article className="faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tan cta-band home-cta">
        <div className="wrap">
          <h2>{homeFinalCta.heading}</h2>
          <p className="lede">{homeFinalCta.body}</p>
          <HomeCtas />
          <p className="home-text-link">
            <Link href={SERVICES_PATH}>{homeHero.servicesLink}</Link>
          </p>
        </div>
      </section>
    </>
  );
}
