"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { InterviewLink } from "@/components/InterviewLink";
import { RestaurantsCallCta } from "@/components/restaurants/RestaurantsCallCta";
import { SarahPhoneImage } from "@/components/SarahContact";
import { LAW_COPY, LAW_CTA_ANCHOR } from "@/lib/law-landing";
import { restaurantsCallLabel } from "@/lib/restaurants-call";
import { RESTAURANTS_COPY } from "@/lib/restaurants-copy";
import { nav, offer } from "@/lib/site";

function isLawRoot(pathname: string) {
  return pathname === "/law";
}

function isRestaurantsRoot(pathname: string) {
  return pathname === "/restaurants";
}

function HeaderOfferCta({
  pathname,
  className,
  onClick,
  compact = false,
}: {
  pathname: string;
  className: string;
  onClick?: () => void;
  compact?: boolean;
}) {
  if (isRestaurantsRoot(pathname)) {
    return (
      <RestaurantsCallCta
        className={`${className}${compact ? " header-law-cta" : " header-law-cta-drawer"}`}
        callLabel={
          compact
            ? RESTAURANTS_COPY.headerCtaCompactLabel
            : restaurantsCallLabel()
        }
        contactLabel={
          compact
            ? RESTAURANTS_COPY.headerContactCtaCompactLabel
            : RESTAURANTS_COPY.headerContactCtaLabel
        }
        noteId={
          compact
            ? "restaurants-header-cta-hold"
            : "restaurants-drawer-cta-hold"
        }
        wrap={false}
        onClick={onClick}
      />
    );
  }

  if (isLawRoot(pathname)) {
    return (
      <a
        className={`${className}${compact ? " header-law-cta" : " header-law-cta-drawer"}`}
        href={`#${LAW_CTA_ANCHOR}`}
        onClick={onClick}
      >
        {compact
          ? LAW_COPY.headerCtaCompactLabel
          : LAW_COPY.headerCtaLabel}
      </a>
    );
  }

  return (
    <InterviewLink className={className} onClick={onClick}>
      {compact ? offer.interviewCtaShort : offer.interviewCta}
    </InterviewLink>
  );
}

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({
  slim = false,
  quiet = false,
}: {
  slim?: boolean;
  quiet?: boolean;
}) {
  const pathname = usePathname() ?? "";
  const lawHeader = isLawRoot(pathname);
  const restaurantsHeader = isRestaurantsRoot(pathname);
  const landingHeader = lawHeader || restaurantsHeader;
  const [open, setOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      menuToggleRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header
      className={`site-header${landingHeader ? " site-header-law" : ""}`}
    >
      <div className={`wrap header-inner${slim ? " header-inner-slim" : ""}`}>
        <Link
          href="/"
          className="logo"
          onClick={() => setOpen(false)}
          aria-label="StorenTech AI"
        >
          <BrandLogo />
        </Link>

        {slim ? null : (
          <nav className="nav-desktop" aria-label="Primary">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {slim ? null : (
          <div className="header-actions">
            {lawHeader && !quiet ? (
              <SarahPhoneImage className="sarah-phone header-sarah-phone" />
            ) : null}
            {landingHeader && !quiet ? (
              <HeaderOfferCta
                pathname={pathname}
                className="btn btn-solid"
                compact
              />
            ) : null}
            <button
              ref={menuToggleRef}
              className="menu-toggle"
              type="button"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <span />
            </button>
          </div>
        )}
      </div>

      {slim ? null : (
        <div
          id="mobile-nav"
          className={`mobile-drawer wrap${open ? " open" : ""}`}
        >
          <nav aria-label="Mobile">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {quiet ? null : (
            <div className="mobile-actions">
              {lawHeader ? (
                <SarahPhoneImage className="sarah-phone header-sarah-phone" />
              ) : null}
              <HeaderOfferCta
                pathname={pathname}
                className="btn btn-solid"
                onClick={() => setOpen(false)}
              />
            </div>
          )}
        </div>
      )}
    </header>
  );
}
