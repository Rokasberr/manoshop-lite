import { CinemaFooter, CinemaHeader } from "./CinemaNavigation";
import { contactEmail } from "../data/contact";
import LanguageSwitch from "./LanguageSwitch";
import { copy, localPath } from "../lib/language";
import { ArrowRight } from "lucide-react";
import { ReactNode } from "react";

type PublicPageShellProps = {
  children: ReactNode;
  legal?: boolean;
};

const contactPhone = "+370 638 43445";

export default function PublicPageShell({ children, legal = false }: PublicPageShellProps) {
  if (legal) {
    return (
      <div className="cinema-home legal-site-shell" id="top">
        <a className="cinema-skip" href="#turinys">{copy("Pereiti prie turinio", "Skip to content")}</a>
        <CinemaHeader />
        {children}
        <CinemaFooter />
      </div>
    );
  }

  return (
    <div className="site-shell detail-site-shell">
      <header className="site-header detail-site-header">
        <a className="wordmark" href={localPath("/")} aria-label={copy("TILVOMA pradžia", "TILVOMA home")}>
          <img src="/tilvoma-mark.svg" width="36" height="36" alt="" />
          <strong>TILVOMA</strong>
        </a>

        <nav className="nav detail-nav" aria-label={copy("Pagrindinė navigacija", "Main navigation")}>
          <a href={localPath("/#paslaugos")}>{copy("Paslaugos", "Services")}</a>
          <a href={localPath("/#kainos")}>{copy("Kainos", "Pricing")}</a>
          <a href={localPath("/#portfolio")}>{copy("Pavyzdžiai", "Portfolio")}</a>
          <a className="nav-cta" href={localPath("/#kontaktai")}>
            {copy("Gauti pasiūlymą ", "Get a quote ")}<ArrowRight size={17} aria-hidden="true" />
          </a>
        </nav>
        <LanguageSwitch />
      </header>

      {children}

      <footer className="site-footer">
        <div className="footer-brand-block">
          <a className="wordmark footer-wordmark" href={localPath("/")}>
            <img src="/tilvoma-mark.svg" width="36" height="36" alt="" />
            <strong>TILVOMA</strong>
          </a>
          <p>{copy("Svetainės, kurios padeda verslui atrodyti profesionaliai ir augti.", "Websites that help businesses present themselves professionally and grow.")}</p>
        </div>
        <div>
          <span className="footer-label">{copy("Kontaktai", "Contact")}</span>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          <br />
          <a href="tel:+37063843445">{contactPhone}</a>
        </div>
        <div>
          <span className="footer-label">TILVOMA</span>
          <p>{copy("© 2026 TILVOMA. Visos teisės saugomos.", "© 2026 TILVOMA. All rights reserved.")}</p>
        </div>
      </footer>
    </div>
  );
}
