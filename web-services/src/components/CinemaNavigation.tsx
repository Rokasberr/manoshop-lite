import { Facebook, Instagram, Mail, Menu, Phone, X } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import CookieConsentBanner from "./CookieConsentBanner";
import LanguageSwitch from "./LanguageSwitch";
import { contactEmail, contactPhone, contactPhoneHref } from "../data/contact";
import { legalLinks } from "../data/siteContent";
import { searchLinks } from "../data/searchLinks";
import { socialLinks } from "../data/socialLinks";
import { trackAnalyticsEvent } from "../lib/analytics";
import { copy, isEnglish, localPath, pagePath } from "../lib/language";

type NavigationProps = {
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
};

const trackCta = (location: string, action: string) => {
  trackAnalyticsEvent("cta_click", { location, action });
};

const navLinks = [
  [copy("Paslaugos", "Services"), "#paslaugos"],
  [copy("Darbai", "Work"), "#portfolio"],
  [copy("Procesas", "Process"), "#procesas"],
  [copy("Kainos", "Pricing"), "#kainos"],
  [copy("D.U.K.", "FAQ"), "#duk"],
  [copy("Kontaktai", "Contact"), "#kontaktai"]
];

export function CinemaHeader({ onNavigate }: NavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      document.getElementById("cinema-menu-toggle")?.focus();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const homeHref = (href: string) => (
    onNavigate ? href : localPath(href === "#top" ? "/" : "/" + href)
  );

  const navigate = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMenuOpen(false);
    onNavigate?.(event, href);
  };

  return (
    <header className="cinema-header">
      <div className="cinema-wrap cinema-header-inner">
        <a className="cinema-brand" href={homeHref("#top")} aria-label={copy("TILVOMA pradžia", "TILVOMA home")} onClick={(event) => navigate(event, "#top")}>
          <span className="cinema-logo"><img src="/tilvoma-mark.svg" alt="" width="42" height="42" /></span>
          TILVOMA
        </a>
        <div className="cinema-header-actions">
          <LanguageSwitch />
          <button
            id="cinema-menu-toggle"
            className="cinema-menu-toggle"
            type="button"
            aria-label={menuOpen ? copy("Uždaryti navigaciją", "Close navigation") : copy("Atidaryti navigaciją", "Open navigation")}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
          </button>
        </div>
        <nav id="primary-navigation" className="cinema-nav" data-open={menuOpen} aria-label={copy("Pagrindinė navigacija", "Main navigation")}>
          {navLinks.map(([label, href]) => (
            <a key={href} href={homeHref(href)} onClick={(event) => navigate(event, href)}>{label}</a>
          ))}
          <a className="cinema-nav-phone" href={contactPhoneHref} onClick={() => trackCta("header", "phone")}>
            <Phone size={15} aria-hidden="true" /> {contactPhone}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function CinemaFooter({ onNavigate }: NavigationProps) {
  return (
    <footer className="cinema-footer">
      <div className="cinema-wrap cinema-footer-layout">
        <div className="cinema-footer-bar">
          <a className="cinema-brand" href={onNavigate ? "#top" : localPath("/")} onClick={(event) => onNavigate?.(event, "#top")}>
            <span className="cinema-logo"><img src="/tilvoma-mark.svg" alt="" width="42" height="42" /></span>
            TILVOMA
          </a>
          <div className="cinema-footer-contact">
            <a href={contactPhoneHref} onClick={() => trackCta("footer", "phone")}>
              <Phone size={17} aria-hidden="true" /> {contactPhone}
            </a>
            <a href={`mailto:${contactEmail}`} onClick={() => trackCta("footer", "email")}>
              <Mail size={17} aria-hidden="true" /> {contactEmail}
            </a>
          </div>
          <nav className="cinema-footer-social" aria-label={copy("TILVOMA socialiniai tinklai", "TILVOMA on social media")}>
            <a
              href={socialLinks[0].href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackCta("footer", "facebook")}
              aria-label={copy("TILVOMA Facebook (atsidarys naujame lange)", "TILVOMA on Facebook (opens in a new tab)")}
            >
              <Facebook size={18} aria-hidden="true" /> Facebook
            </a>
            <a
              href={socialLinks[1].href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackCta("footer", "instagram")}
              aria-label={copy("TILVOMA Instagram (atsidarys naujame lange)", "TILVOMA on Instagram (opens in a new tab)")}
            >
              <Instagram size={18} aria-hidden="true" /> Instagram
            </a>
          </nav>
        </div>
        {!isEnglish && (
          <nav className="cinema-legal" aria-label="Paslaugos ir informacija">
            {Object.entries(searchLinks).map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </nav>
        )}
        <nav className="cinema-legal" aria-label={copy("Teisinė informacija", "Legal information")}>
          {legalLinks.map(([label, href]) => <a key={href} href={localPath(href)} aria-current={pagePath === href ? "page" : undefined}>{label}</a>)}
        </nav>
        <div className="cinema-footer-meta">
          <p>{copy("© 2026 TILVOMA. Visos teisės saugomos.", "© 2026 TILVOMA. All rights reserved.")}</p>
          <CookieConsentBanner inlineSettings />
        </div>
      </div>
    </footer>
  );
}
