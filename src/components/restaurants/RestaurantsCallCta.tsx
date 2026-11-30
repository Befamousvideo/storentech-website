"use client";

import { useEffect, useState } from "react";
import { trackBookCallClick, trackClickToCall } from "@/lib/analytics";
import { isCallButtonVisible } from "@/lib/call-button-hours";
import {
  restaurantsBookingHref,
  restaurantsCallLabel,
  restaurantsCallNumber,
  restaurantsTelHref,
} from "@/lib/restaurants-call";
import {
  RESTAURANTS_COPY,
  RESTAURANTS_FORM_ID,
  RESTAURANTS_PAGE_ID,
} from "@/lib/restaurants-copy";
import {
  persistLeadAttribution,
  pickUtm,
  readBrowserLeadAttribution,
  withUtmHref,
} from "@/lib/utm";

type CtaMode = "call" | "contact";

function persistRestaurantsAttribution() {
  const attribution = {
    ...readBrowserLeadAttribution(),
    page: RESTAURANTS_PAGE_ID,
  };
  persistLeadAttribution(attribution);
  return attribution;
}

export function RestaurantsOfferCtas({
  className = "law-cta",
  bookClassName = "law-cta law-cta-secondary",
  phoneNumber = restaurantsCallNumber(),
  bookingHref = restaurantsBookingHref(),
  showBook = true,
  onClick,
}: {
  className?: string;
  bookClassName?: string;
  phoneNumber?: string;
  bookingHref?: string;
  showBook?: boolean;
  onClick?: () => void;
}) {
  const [mode, setMode] = useState<CtaMode>("call");
  const [bookHref, setBookHref] = useState(bookingHref);
  const telHref = restaurantsTelHref(phoneNumber);
  const callLabel = restaurantsCallLabel(phoneNumber);
  const contactHref = `#${RESTAURANTS_FORM_ID}`;

  useEffect(() => {
    const attribution = persistRestaurantsAttribution();
    setBookHref(withUtmHref(bookingHref, pickUtm(attribution)));
    setMode(isCallButtonVisible() ? "call" : "contact");
  }, [bookingHref]);

  const primary =
    mode === "call" ? (
      <a
        className={className}
        href={telHref}
        onClick={() => {
          trackClickToCall(RESTAURANTS_PAGE_ID);
          onClick?.();
        }}
      >
        {callLabel}
      </a>
    ) : (
      <a className={className} href={contactHref} onClick={onClick}>
        {RESTAURANTS_COPY.firstStep.contactCtaLabel}
      </a>
    );

  return (
    <div className="restaurants-cta-row">
      {primary}
      {showBook ? (
        <a
          className={bookClassName}
          href={bookHref}
          rel={bookHref.startsWith("http") ? "noopener noreferrer" : undefined}
          target={bookHref.startsWith("http") ? "_blank" : undefined}
          onClick={() => {
            trackBookCallClick(RESTAURANTS_PAGE_ID);
            onClick?.();
          }}
        >
          {RESTAURANTS_COPY.firstStep.bookLabel}
        </a>
      ) : null}
    </div>
  );
}

export function RestaurantsCallCta({
  callLabel,
  contactLabel,
  className = "law-cta",
  phoneNumber = restaurantsCallNumber(),
  wrap = true,
  onClick,
}: {
  callLabel: string;
  contactLabel: string;
  noteId?: string;
  className?: string;
  phoneNumber?: string;
  wrap?: boolean;
  onClick?: () => void;
}) {
  const [mode, setMode] = useState<CtaMode>("call");
  const telHref = restaurantsTelHref(phoneNumber);
  const contactHref = `#${RESTAURANTS_FORM_ID}`;

  useEffect(() => {
    persistRestaurantsAttribution();
    setMode(isCallButtonVisible() ? "call" : "contact");
  }, []);

  const control =
    mode === "call" ? (
      <a
        className={className}
        href={telHref}
        onClick={() => {
          trackClickToCall(RESTAURANTS_PAGE_ID);
          onClick?.();
        }}
      >
        {callLabel}
      </a>
    ) : (
      <a className={className} href={contactHref} onClick={onClick}>
        {contactLabel}
      </a>
    );

  if (!wrap) return control;
  return <div className="law-cta-block">{control}</div>;
}
