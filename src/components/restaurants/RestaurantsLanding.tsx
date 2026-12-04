import { ContactForm } from "@/components/ContactForm";
import { RestaurantsOfferCtas } from "@/components/restaurants/RestaurantsCallCta";
import {
  RESTAURANTS_COPY,
  RESTAURANTS_CTA_ANCHOR,
  RESTAURANTS_FORM_ID,
} from "@/lib/restaurants-copy";

export function RestaurantsLanding() {
  return (
    <article className="law-landing restaurants-landing">
      <header className="law-hero">
        <div className="wrap law-hero-grid">
          <div className="law-hero-copy">
            <h1>{RESTAURANTS_COPY.hero.h1}</h1>
            {RESTAURANTS_COPY.hero.subhead.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="law-subhead">
                {paragraph}
              </p>
            ))}
            <div id={RESTAURANTS_CTA_ANCHOR}>
              <RestaurantsOfferCtas />
            </div>
          </div>
        </div>
      </header>

      <section
        className="law-section"
        aria-labelledby="restaurants-what-you-get-heading"
      >
        <div className="wrap">
          <h2 id="restaurants-what-you-get-heading">
            {RESTAURANTS_COPY.whatYouGet.heading}
          </h2>
          <p className="law-rules-intro">{RESTAURANTS_COPY.whatYouGet.intro}</p>
          <ul className="restaurants-points">
            {RESTAURANTS_COPY.whatYouGet.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="law-section law-section-tint"
        aria-labelledby="restaurants-who-heading"
      >
        <div className="wrap">
          <h2 id="restaurants-who-heading">{RESTAURANTS_COPY.whoItsFor.heading}</h2>
          <p className="law-rules-intro">{RESTAURANTS_COPY.whoItsFor.body}</p>
        </div>
      </section>

      <section
        className="law-section law-closing"
        aria-labelledby="restaurants-first-step-heading"
      >
        <div className="wrap">
          <h2 id="restaurants-first-step-heading">
            {RESTAURANTS_COPY.firstStep.heading}
          </h2>
          <p className="law-cta-note">{RESTAURANTS_COPY.firstStep.body}</p>
          <RestaurantsOfferCtas />
          <div className="restaurants-form">
            <ContactForm
              id={RESTAURANTS_FORM_ID}
              submitLabel={RESTAURANTS_COPY.firstStep.formSubmitLabel}
              successMessage={RESTAURANTS_COPY.firstStep.formSuccess}
            />
          </div>
        </div>
      </section>
    </article>
  );
}
