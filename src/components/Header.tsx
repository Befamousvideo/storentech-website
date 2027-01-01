"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { RestaurantsCallCta } from "@/components/restaurants/RestaurantsCallCta";
import { SarahPhoneImage } from "@/components/SarahContact";
import { LAW_COPY } from "@/lib/law-landing";
import { restaurantsCallLabel } from "@/lib/restaurants-call";
import { RESTAURANTS_COPY } from "@/lib/restaurants-copy";
import { nav, offer, servicesNavItems } from "@/lib/site";

function isLawRoot(pathname: string) {
  return pathname === "/law";
}

function isRestaurantsRoot(pathname: string) {
  return pathname === "/restaurants";
}

function isHomeOrServices(pathname: string) {
  return pathname === "/" || pathname === "/services";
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
      <IntakeLink
        className={`${className}${compact ? " header-law-cta" : " header-law-cta-drawer"}`}
        onClick={onClick}
      >
        {compact
          ? LAW_COPY.headerCtaCompactLabel
          : LAW_COPY.headerCtaLabel}
      </IntakeLink>
    );
  }

  if (isHomeOrServices(pathname)) {
    return (
      <IntakeLink className={className} onClick={onClick}>
        {offer.bookingCta}
      </IntakeLink>
    );
  }

  return (
    <InterviewLink className={className} onClick={onClick}>
      {compact ? offer.interviewCtaShort : offer.interviewCta}
    </InterviewLink>
  );
}

function isCurrent(pathname: string, href: string) {
  const path = href.split("#")[0] ?? href;
  return pathname === path || pathname.startsWith(`${path}/`);
}

function hasChildren(
  item: (typeof nav)[number],
): item is (typeof nav)[number] & { children: typeof servicesNavItems } {
  return "children" in item && Array.isArray(item.children);
}

function ServicesDropdown({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
    }
    function onPointerDown(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  return (
    <div
      className={`nav-item${open ? " open" : ""}`}
      ref={wrapRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href="/services"
        aria-current={isCurrent(pathname, "/services") ? "page" : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onFocus={() => setOpen(true)}
        onClick={onNavigate}
      >
        Services
      </Link>
      <ul className="nav-dropdown" id={menuId} role="list">
        {servicesNavItems.map((child) => (
          <li key={child.href}>
            <Link
              href={child.href}
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
            >
              <span className="nav-dropdown-label">{child.label}</span>
              <span className="nav-dropdown-desc">{child.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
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
            {nav.map((item) =>
              hasChildren(item) ? (
                <ServicesDropdown
                  key={item.href}
                  pathname={pathname}
                />
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ),
            )}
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
            {nav.map((item) =>
              hasChildren(item) ? (
                <div className="mobile-nav-group" key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={
                      isCurrent(pathname, item.href) ? "page" : undefined
                    }
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                  <div className="mobile-subnav">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={() => setOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ),
            )}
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
