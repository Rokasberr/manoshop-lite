import LanguageSwitch from "./LanguageSwitch";
import { copy, localPath } from "../lib/language";
import { ArrowRight } from "lucide-react";
import { ReactNode } from "react";

type PublicPageShellProps = {
  children: ReactNode;
};

const contactEmail = "labas@stilloak-studio.com";
const contactPhone = "+370 638 43445";

export default function PublicPageShell({ children }: PublicPageShellProps) {
  return (
    <div className="site-shell detail-site-shell">
      <header className="site-header detail-site-header">
        <a className="wordmark" href={localPath("/")} aria-label={copy("Stilloak Web pradžia", "Stilloak Web home")}>
          <strong>Stilloak</strong>
          <span>Web Studio</span>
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
            <strong>Stilloak</strong>
            <span>Web Studio</span>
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
          <span className="footer-label">Stilloak Studio</span>
          <p>{copy("© 2026 Stilloak Studio. Visos teisės saugomos.", "© 2026 Stilloak Studio. All rights reserved.")}</p>
        </div>
      </footer>
    </div>
  );
}
